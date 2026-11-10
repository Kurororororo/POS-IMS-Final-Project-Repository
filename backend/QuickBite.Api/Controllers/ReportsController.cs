using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Data;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/reports")]
public class ReportsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ReportsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// GET /api/reports/summary
    /// Manager only. Computes KPIs, hourly sales volume, sales mix, top rankings,
    /// and drawer reconciliation strictly from database Orders, OrderItems, and Stock.
    /// </summary>
    [HttpGet("summary")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> GetSummaryReport([FromQuery] string period = "DAILY")
    {
        // Resolve Asia/Manila (UTC+8) timezone
        TimeZoneInfo manilaTz;
        try
        {
            manilaTz = TimeZoneInfo.FindSystemTimeZoneById("Asia/Manila");
        }
        catch (TimeZoneNotFoundException)
        {
            try
            {
                manilaTz = TimeZoneInfo.FindSystemTimeZoneById("Singapore Standard Time");
            }
            catch (TimeZoneNotFoundException)
            {
                manilaTz = TimeZoneInfo.CreateCustomTimeZone("Asia/Manila", TimeSpan.FromHours(8), "Asia/Manila", "Asia/Manila");
            }
        }

        var manilaNow = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, manilaTz);
        DateTime manilaPeriodStart;
        var upperPeriod = period?.Trim().ToUpperInvariant() ?? "DAILY";

        switch (upperPeriod)
        {
            case "WEEKLY":
                // Start of current week (Monday 00:00:00 Manila Time)
                int diff = (7 + (manilaNow.DayOfWeek - DayOfWeek.Monday)) % 7;
                manilaPeriodStart = manilaNow.Date.AddDays(-diff);
                break;
            case "MONTHLY":
                // Start of current month (1st day 00:00:00 Manila Time)
                manilaPeriodStart = new DateTime(manilaNow.Year, manilaNow.Month, 1, 0, 0, 0, DateTimeKind.Unspecified);
                break;
            case "DAILY":
            default:
                // Start of today (00:00:00 Manila Time)
                manilaPeriodStart = manilaNow.Date;
                upperPeriod = "DAILY";
                break;
        }

        var startUtc = TimeZoneInfo.ConvertTimeToUtc(manilaPeriodStart, manilaTz);

        // Filter orders strictly by period start timestamp in database UTC
        var orders = await _context.Orders
            .Where(o => o.CreatedAt >= startUtc)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.MenuItem)
            .AsNoTracking()
            .ToListAsync();

        var totalSales = orders.Sum(o => o.Total);
        var totalOrdersCompleted = orders.Count;
        var averageOrderValue = totalOrdersCompleted > 0 ? totalSales / totalOrdersCompleted : 0;

        // Cash collected represents actual net sales revenue in drawer (CashTendered minus ChangeDue)
        var cashCollected = orders.Sum(o => o.CashTendered - o.ChangeDue);

        // Standard operating window: 11A - 8P (grouped in Asia/Manila local hours)
        var standardHours = new[] { "11A", "12P", "1P", "2P", "3P", "4P", "5P", "6P", "7P", "8P" };
        var hourTotals = standardHours.ToDictionary(h => h, _ => 0m);

        foreach (var order in orders)
        {
            var manilaOrderTime = TimeZoneInfo.ConvertTimeFromUtc(order.CreatedAt, manilaTz);
            var hour = manilaOrderTime.Hour;
            var label = hour == 12 ? "12P" : hour > 12 ? $"{hour - 12}P" : $"{hour}A";
            if (hourTotals.ContainsKey(label))
            {
                hourTotals[label] += order.Total;
            }
        }

        var maxHourVol = hourTotals.Values.Any() ? hourTotals.Values.Max() : 0;
        var hourlyVolume = standardHours.Select(h => new
        {
            hour = h,
            volume = Math.Round(hourTotals[h]),
            isPeak = maxHourVol > 0 && hourTotals[h] == maxHourVol
        }).ToList();

        // Top rankings calculated using historical snapshot price (UnitPrice)
        var allOrderItems = orders.SelectMany(o => o.OrderItems).ToList();
        var totalUnitsSold = allOrderItems.Sum(oi => oi.Quantity);

        var topRankings = allOrderItems
            .GroupBy(oi => oi.MenuItemId)
            .Select(g =>
            {
                var firstItem = g.First();
                var menuItem = firstItem.MenuItem;
                var unitsSold = g.Sum(x => x.Quantity);
                var revenue = g.Sum(x => x.Quantity * x.UnitPrice);
                var share = totalSales > 0 ? (revenue / totalSales) * 100 : 0;
                var snapshotUnitPrice = unitsSold > 0 ? revenue / unitsSold : firstItem.UnitPrice;

                return new
                {
                    menuItemId = g.Key,
                    name = menuItem != null ? menuItem.Name : $"Item #{g.Key}",
                    sku = menuItem != null ? $"{menuItem.Category.ToUpper()} · ID #{menuItem.Id}" : $"ID #{g.Key}",
                    unitsSold,
                    unitPrice = snapshotUnitPrice,
                    totalRevenue = revenue,
                    share = Math.Round(share, 1)
                };
            })
            .OrderByDescending(x => x.unitsSold)
            .Select((item, idx) => new
            {
                rank = idx + 1,
                item.name,
                item.sku,
                item.unitsSold,
                item.unitPrice,
                item.totalRevenue,
                item.share
            })
            .ToList();

        // Combo Mix / Donut breakdown
        var palette = new[] { "#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe" };
        var comboMix = topRankings.Take(5).Select((r, idx) => new
        {
            name = r.name,
            percentage = totalUnitsSold > 0 ? Math.Round(((decimal)r.unitsSold / totalUnitsSold) * 100, 1) : 0,
            units = r.unitsSold,
            color = palette[idx % palette.Length]
        }).ToList();

        var shiftReconciliation = new
        {
            batchId = $"#842-{manilaNow:yyyyMMdd}",
            matchedAmount = cashCollected,
            note = totalOrdersCompleted == 0
                ? "Shift drawer opened. No sales orders recorded yet."
                : $"Expected drawer sales computed from {totalOrdersCompleted} completed database orders. Physical count verification pending shift closeout."
        };

        return Ok(new
        {
            period = upperPeriod,
            kpis = new
            {
                totalSales = Math.Round(totalSales, 2),
                totalOrdersCompleted,
                averageOrderValue = Math.Round(averageOrderValue, 2),
                cashCollected = Math.Round(cashCollected, 2)
            },
            hourlyVolume,
            salesMix = comboMix,
            comboMix,
            topRankings,
            shiftReconciliation
        });
    }
}
