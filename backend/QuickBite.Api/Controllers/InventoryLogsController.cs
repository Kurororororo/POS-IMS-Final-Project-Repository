using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Data;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/inventory-logs")]
public class InventoryLogsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private static readonly TimeZoneInfo ManilaTimeZone = ResolveManilaTimeZone();

    public InventoryLogsController(ApplicationDbContext context)
    {
        _context = context;
    }

    private static TimeZoneInfo ResolveManilaTimeZone()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("Asia/Manila");
        }
        catch (TimeZoneNotFoundException)
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById("Singapore Standard Time");
            }
            catch (TimeZoneNotFoundException)
            {
                return TimeZoneInfo.CreateCustomTimeZone("Asia/Manila", TimeSpan.FromHours(8), "Asia/Manila", "Asia/Manila");
            }
        }
    }

    /// <summary>
    /// GET /api/inventory-logs
    /// Manager only. Returns recent inventory movement audit records in Philippines Time (GMT+8).
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> GetInventoryLogs([FromQuery] int limit = 50)
    {
        var rawLogs = await _context.InventoryLogs
            .Include(l => l.MenuItem)
            .Include(l => l.User)
            .OrderByDescending(l => l.CreatedAt)
            .Take(Math.Min(limit, 200))
            .ToListAsync();

        var logs = rawLogs.Select(l =>
        {
            var manilaTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(l.CreatedAt, DateTimeKind.Utc), ManilaTimeZone);
            return new
            {
                id = l.Id.ToString(),
                time = manilaTime.ToString("HH:mm:ss"),
                date = manilaTime.ToString("yyyy-MM-dd"),
                eventType = l.EventType,
                menuItemId = l.MenuItemId,
                skuName = l.MenuItem != null ? l.MenuItem.Name : $"Item #{l.MenuItemId}",
                category = l.MenuItem != null ? l.MenuItem.Category : "General",
                adjustment = l.Quantity > 0 ? $"+{l.Quantity}" : $"{l.Quantity}",
                quantity = l.Quantity,
                operatorName = l.User != null ? l.User.FullName : "System",
                memo = !string.IsNullOrWhiteSpace(l.BatchTag)
                    ? $"Batch {l.BatchTag} · {l.Notes ?? "Stock intake"}"
                    : !string.IsNullOrWhiteSpace(l.ReasonCode)
                        ? $"{l.ReasonCode} · {l.Attestation ?? l.Notes ?? "Disposal"}"
                        : l.Notes ?? "Inventory adjustment",
                reasonCode = l.ReasonCode,
                notes = l.Notes,
                attestation = l.Attestation
            };
        }).ToList();

        return Ok(logs);
    }
}
