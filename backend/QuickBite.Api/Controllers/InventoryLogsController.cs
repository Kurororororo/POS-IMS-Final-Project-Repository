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

    public InventoryLogsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// GET /api/inventory-logs
    /// Manager only. Returns recent inventory movement audit records.
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> GetInventoryLogs([FromQuery] int limit = 50)
    {
        var logs = await _context.InventoryLogs
            .Include(l => l.MenuItem)
            .Include(l => l.User)
            .OrderByDescending(l => l.CreatedAt)
            .Take(Math.Min(limit, 200))
            .Select(l => new
            {
                id = l.Id.ToString(),
                time = l.CreatedAt.ToLocalTime().ToString("HH:mm:ss"),
                date = l.CreatedAt.ToLocalTime().ToString("yyyy-MM-dd"),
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
            })
            .ToListAsync();

        return Ok(logs);
    }
}
