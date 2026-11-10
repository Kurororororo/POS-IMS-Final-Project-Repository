using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Data;
using QuickBite.Api.Models;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/menu-items")]
public class MenuItemsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MenuItemsController(ApplicationDbContext context)
    {
        _context = context;
    }

    public record MenuItemResponseDto(
        int Id,
        string Name,
        string Category,
        decimal Price,
        bool IsActive,
        int CurrentStock,
        int ReorderPar
    );

    public record CreateMenuItemRequest(
        string? Name,
        string? Category,
        decimal Price,
        int? InitialStock,
        int? ReorderPar
    );

    public record UpdateMenuItemRequest(
        string? Name,
        string? Category,
        decimal Price,
        int? ReorderPar,
        bool? IsActive
    );

    /// <summary>
    /// GET /api/menu-items?category=
    /// Accessible by Cashier and Manager
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Manager,Cashier")]
    public async Task<ActionResult<IEnumerable<MenuItemResponseDto>>> GetMenuItems(
        [FromQuery] string? category,
        [FromQuery] bool includeInactive = false)
    {
        var query = _context.MenuItems
            .Include(m => m.Stock)
            .AsNoTracking();

        if (!includeInactive)
        {
            query = query.Where(m => m.IsActive);
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("ALL", StringComparison.OrdinalIgnoreCase))
        {
            var normalized = category.Trim();
            // Map frontend display tabs if needed
            if (normalized.Contains("SET", StringComparison.OrdinalIgnoreCase) || normalized.Contains("COMBO", StringComparison.OrdinalIgnoreCase))
            {
                normalized = "SetMeal";
            }
            else if (normalized.Contains("SIDE", StringComparison.OrdinalIgnoreCase))
            {
                normalized = "Side";
            }
            else if (normalized.Contains("BEVERAGE", StringComparison.OrdinalIgnoreCase) || normalized.Contains("DRINK", StringComparison.OrdinalIgnoreCase))
            {
                normalized = "Beverage";
            }

            query = query.Where(m => m.Category.ToLower() == normalized.ToLower());
        }

        var items = await query
            .OrderBy(m => m.Category)
            .ThenBy(m => m.Name)
            .Select(m => new MenuItemResponseDto(
                m.Id,
                m.Name,
                m.Category,
                m.Price,
                m.IsActive,
                m.Stock != null ? m.Stock.CurrentStock : 0,
                m.Stock != null ? m.Stock.ReorderPar : 15
            ))
            .ToListAsync();

        return Ok(items);
    }

    /// <summary>
    /// POST /api/menu-items
    /// Manager only. Validate: name required, price > 0.
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<MenuItemResponseDto>> CreateMenuItem([FromBody] CreateMenuItemRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new { message = "Item name is required." });
        }

        if (request.Price <= 0)
        {
            return BadRequest(new { message = "Item price must be greater than zero." });
        }

        var category = string.IsNullOrWhiteSpace(request.Category) ? "SetMeal" : request.Category.Trim();
        var initialStock = request.InitialStock ?? 0;
        if (initialStock < 0)
        {
            return BadRequest(new { message = "Initial stock cannot be negative." });
        }

        var reorderPar = request.ReorderPar ?? 15;
        if (reorderPar < 0)
        {
            return BadRequest(new { message = "Reorder par cannot be negative." });
        }

        var menuItem = new MenuItem
        {
            Name = request.Name.Trim(),
            Category = category,
            Price = Math.Round(request.Price, 2),
            IsActive = true
        };

        await _context.MenuItems.AddAsync(menuItem);
        await _context.SaveChangesAsync();

        var stock = new Stock
        {
            MenuItemId = menuItem.Id,
            CurrentStock = initialStock,
            ReorderPar = reorderPar
        };
        await _context.Stock.AddAsync(stock);

        if (initialStock > 0)
        {
            await _context.InventoryLogs.AddAsync(new InventoryLog
            {
                MenuItemId = menuItem.Id,
                EventType = "STOCK_IN",
                Quantity = initialStock,
                BatchTag = "NEW-ITEM",
                Notes = "Initial stock recorded upon creation",
                CreatedAt = DateTime.UtcNow
            });
        }

        await _context.SaveChangesAsync();

        var response = new MenuItemResponseDto(
            menuItem.Id,
            menuItem.Name,
            menuItem.Category,
            menuItem.Price,
            menuItem.IsActive,
            stock.CurrentStock,
            stock.ReorderPar
        );

        return CreatedAtAction(nameof(GetMenuItems), new { id = menuItem.Id }, response);
    }

    /// <summary>
    /// PUT /api/menu-items/{id}
    /// Manager only. Validate: name required, price > 0.
    /// </summary>
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<MenuItemResponseDto>> UpdateMenuItem(int id, [FromBody] UpdateMenuItemRequest request)
    {
        var menuItem = await _context.MenuItems
            .Include(m => m.Stock)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (menuItem == null)
        {
            return NotFound(new { message = $"Menu item with ID {id} not found." });
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new { message = "Item name is required." });
        }

        if (request.Price <= 0)
        {
            return BadRequest(new { message = "Item price must be greater than zero." });
        }

        menuItem.Name = request.Name.Trim();
        if (!string.IsNullOrWhiteSpace(request.Category))
        {
            menuItem.Category = request.Category.Trim();
        }
        menuItem.Price = Math.Round(request.Price, 2);

        if (request.IsActive.HasValue)
        {
            menuItem.IsActive = request.IsActive.Value;
        }

        if (request.ReorderPar.HasValue && request.ReorderPar.Value >= 0)
        {
            if (menuItem.Stock == null)
            {
                menuItem.Stock = new Stock { MenuItemId = menuItem.Id, CurrentStock = 0, ReorderPar = request.ReorderPar.Value };
                await _context.Stock.AddAsync(menuItem.Stock);
            }
            else
            {
                menuItem.Stock.ReorderPar = request.ReorderPar.Value;
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new MenuItemResponseDto(
            menuItem.Id,
            menuItem.Name,
            menuItem.Category,
            menuItem.Price,
            menuItem.IsActive,
            menuItem.Stock?.CurrentStock ?? 0,
            menuItem.Stock?.ReorderPar ?? 15
        ));
    }

    /// <summary>
    /// DELETE /api/menu-items/{id}
    /// Manager only. Soft delete when item has past orders.
    /// </summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> DeleteMenuItem(int id)
    {
        var menuItem = await _context.MenuItems
            .Include(m => m.OrderItems)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (menuItem == null)
        {
            return NotFound(new { message = $"Menu item with ID {id} not found." });
        }

        var hasOrders = await _context.OrderItems.AnyAsync(oi => oi.MenuItemId == id);

        // Soft delete
        menuItem.IsActive = false;
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = hasOrders
                ? $"Menu item '{menuItem.Name}' (ID: {id}) deactivated (soft deleted) because it is linked to past orders."
                : $"Menu item '{menuItem.Name}' (ID: {id}) deactivated successfully.",
            softDeleted = true,
            id
        });
    }
}
