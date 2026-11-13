using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Data;
using QuickBite.Api.Models;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/stock")]
public class StockController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private static readonly TimeZoneInfo ManilaTimeZone = ResolveManilaTimeZone();

    public StockController(ApplicationDbContext context)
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

    public record StockInRequest(
        int MenuItemId,
        int Quantity,
        string? BatchTag,
        string? Notes
    );

    public record WasteRequest(
        int MenuItemId,
        int Quantity,
        string? ReasonCode,
        string? Attestation,
        string? Notes
    );

    /// <summary>
    /// GET /api/stock
    /// Accessible by Manager and Cashier.
    /// Returns stock matrix and summary KPI cards.
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Manager,Cashier")]
    public async Task<IActionResult> GetStockMatrix()
    {
        var rawItems = await _context.MenuItems
            .Where(m => m.IsActive)
            .Include(m => m.Stock)
            .OrderBy(m => m.Category)
            .ThenBy(m => m.Name)
            .ToListAsync();

        var matrixItems = rawItems.Select(m =>
        {
            var stock = m.Stock?.CurrentStock ?? 0;
            var par = m.Stock?.ReorderPar ?? 15;
            var criticalThreshold = Math.Max(5, (int)Math.Ceiling(par * 0.35));

            string status = stock <= criticalThreshold ? "CRITICAL LOW"
                          : stock <= par ? "LOW WARNING"
                          : "ADEQUATE";

            return new
            {
                id = m.Id,
                menuItemId = m.Id,
                name = m.Name,
                category = m.Category,
                price = m.Price,
                currentStock = stock,
                reorderPar = par,
                status
            };
        }).ToList();

        var totalSkus = matrixItems.Count;
        var adequate = matrixItems.Count(i => i.status == "ADEQUATE");
        var lowWarning = matrixItems.Count(i => i.status == "LOW WARNING");
        var criticalLow = matrixItems.Count(i => i.status == "CRITICAL LOW");
        var totalUnits = matrixItems.Sum(i => i.currentStock);

        return Ok(new
        {
            items = matrixItems,
            summary = new
            {
                totalSkus,
                adequate,
                lowWarning,
                criticalLow,
                totalUnits
            }
        });
    }

    /// <summary>
    /// POST /api/stock/in
    /// Manager only. Increases stock and writes an InventoryLogs row with concurrency locking.
    /// </summary>
    [HttpPost("in")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> RecordStockIn([FromBody] StockInRequest request)
    {
        if (request.Quantity <= 0)
        {
            return BadRequest(new { message = "Quantity must be greater than zero." });
        }

        await using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var menuItem = await _context.MenuItems
                .FirstOrDefaultAsync(m => m.Id == request.MenuItemId);

            if (menuItem == null)
            {
                await transaction.RollbackAsync();
                return NotFound(new { message = $"Menu item with ID {request.MenuItemId} not found." });
            }

            // Pessimistic row lock on Stock row to prevent concurrent race conditions
            Stock? stock;
            if (_context.Database.IsNpgsql())
            {
                stock = await _context.Stock
                    .FromSqlInterpolated($"SELECT * FROM \"Stock\" WHERE \"MenuItemId\" = {request.MenuItemId} FOR UPDATE")
                    .FirstOrDefaultAsync();
            }
            else
            {
                stock = await _context.Stock
                    .FirstOrDefaultAsync(s => s.MenuItemId == request.MenuItemId);
            }

            if (stock == null)
            {
                stock = new Stock
                {
                    MenuItemId = menuItem.Id,
                    CurrentStock = request.Quantity,
                    ReorderPar = 15
                };
                await _context.Stock.AddAsync(stock);
            }
            else
            {
                stock.CurrentStock += request.Quantity;
            }

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var actorName = User.FindFirstValue(ClaimTypes.Name) ?? "Manager";

            var log = new InventoryLog
            {
                MenuItemId = menuItem.Id,
                EventType = "STOCK_IN",
                Quantity = request.Quantity,
                BatchTag = string.IsNullOrWhiteSpace(request.BatchTag) ? $"INTAKE-{DateTime.UtcNow:MMdd}" : request.BatchTag.Trim(),
                Notes = request.Notes?.Trim(),
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.InventoryLogs.AddAsync(log);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                success = true,
                message = $"Stock increased by {request.Quantity} units for '{menuItem.Name}'.",
                item = new
                {
                    id = menuItem.Id,
                    name = menuItem.Name,
                    currentStock = stock.CurrentStock,
                    reorderPar = stock.ReorderPar
                },
                log = new
                {
                    id = log.Id,
                    time = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(log.CreatedAt, DateTimeKind.Utc), ManilaTimeZone).ToString("HH:mm:ss"),
                    eventType = log.EventType,
                    skuName = menuItem.Name,
                    adjustment = $"+{request.Quantity}",
                    operatorName = actorName,
                    memo = $"Batch {log.BatchTag} · {log.Notes ?? "Stock intake"}"
                }
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "Error recording stock in", error = ex.Message });
        }
    }

    /// <summary>
    /// POST /api/stock/waste
    /// Manager only. Decreases stock with row lock, rejects if quantity > current stock,
    /// requires reason code and attestation, writes an InventoryLogs row.
    /// </summary>
    [HttpPost("waste")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> RecordWaste([FromBody] WasteRequest request)
    {
        if (request.Quantity <= 0)
        {
            return BadRequest(new { message = "Quantity must be greater than zero." });
        }

        if (string.IsNullOrWhiteSpace(request.ReasonCode))
        {
            return BadRequest(new { message = "Reason code is required (e.g. EXPIRED, DAMAGED, CONTAMINATED)." });
        }

        if (string.IsNullOrWhiteSpace(request.Attestation))
        {
            return BadRequest(new { message = "Attestation is required to certify inventory disposal." });
        }

        await using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var menuItem = await _context.MenuItems
                .FirstOrDefaultAsync(m => m.Id == request.MenuItemId);

            if (menuItem == null)
            {
                await transaction.RollbackAsync();
                return NotFound(new { message = $"Menu item with ID {request.MenuItemId} not found." });
            }

            // Pessimistic row lock on Stock row to prevent concurrent overselling/overdisposal
            Stock? stock;
            if (_context.Database.IsNpgsql())
            {
                stock = await _context.Stock
                    .FromSqlInterpolated($"SELECT * FROM \"Stock\" WHERE \"MenuItemId\" = {request.MenuItemId} FOR UPDATE")
                    .FirstOrDefaultAsync();
            }
            else
            {
                stock = await _context.Stock
                    .FirstOrDefaultAsync(s => s.MenuItemId == request.MenuItemId);
            }

            var currentStock = stock?.CurrentStock ?? 0;
            if (request.Quantity > currentStock)
            {
                await transaction.RollbackAsync();
                return Conflict(new
                {
                    message = $"Cannot record waste exceeding available stock. Available: {currentStock}, Requested: {request.Quantity}."
                });
            }

            stock!.CurrentStock -= request.Quantity;

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var actorName = User.FindFirstValue(ClaimTypes.Name) ?? "Manager";

            var log = new InventoryLog
            {
                MenuItemId = menuItem.Id,
                EventType = "WASTE",
                Quantity = -request.Quantity,
                ReasonCode = request.ReasonCode.Trim(),
                Attestation = request.Attestation.Trim(),
                Notes = request.Notes?.Trim(),
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.InventoryLogs.AddAsync(log);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                success = true,
                message = $"Waste of {request.Quantity} units recorded for '{menuItem.Name}'.",
                item = new
                {
                    id = menuItem.Id,
                    name = menuItem.Name,
                    currentStock = stock.CurrentStock,
                    reorderPar = stock.ReorderPar
                },
                log = new
                {
                    id = log.Id,
                    time = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(log.CreatedAt, DateTimeKind.Utc), ManilaTimeZone).ToString("HH:mm:ss"),
                    eventType = log.EventType,
                    skuName = menuItem.Name,
                    adjustment = $"-{request.Quantity}",
                    operatorName = actorName,
                    memo = $"{log.ReasonCode} · {log.Attestation}"
                }
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "Error recording waste", error = ex.Message });
        }
    }
}
