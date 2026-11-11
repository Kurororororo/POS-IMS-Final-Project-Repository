using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Data;
using QuickBite.Api.Models;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OrdersController(ApplicationDbContext context)
    {
        _context = context;
    }

    public record OrderItemRequest(int MenuItemId, int Quantity);

    public record CreateOrderRequest(
        string? OrderType,
        decimal CashTendered,
        List<OrderItemRequest>? Items
    );

    /// <summary>
    /// POST /api/orders
    /// Accessible by Cashier and Manager.
    /// Executes checkout in ONE atomic database transaction:
    /// - Verifies stock availability (rejects with 409 if insufficient)
    /// - Decrements stock
    /// - Saves Order & OrderItems
    /// - Appends SALE rows to InventoryLogs
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Cashier,Manager")]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        if (request.Items == null || request.Items.Count == 0)
        {
            return BadRequest(new { message = "Order must contain at least one item." });
        }

        foreach (var item in request.Items)
        {
            if (item.Quantity <= 0)
            {
                return BadRequest(new { message = "Item quantity must be greater than zero." });
            }
        }

        // 1. Aggregate duplicate MenuItemIds before validating and deducting stock
        var aggregatedItems = request.Items
            .GroupBy(i => i.MenuItemId)
            .Select(g => new { MenuItemId = g.Key, TotalQuantity = g.Sum(x => x.Quantity) })
            .ToList();

        var orderedItemIds = aggregatedItems.Select(x => x.MenuItemId).OrderBy(id => id).ToArray();

        // 2. Begin atomic transaction
        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // 3. PostgreSQL row-level pessimistic locking: SELECT ... FOR UPDATE ordered deterministically by MenuItemId
            Dictionary<int, Stock> stocks;
            if (_context.Database.IsNpgsql())
            {
                stocks = await _context.Stock
                    .FromSqlInterpolated($"SELECT * FROM \"Stock\" WHERE \"MenuItemId\" = ANY({orderedItemIds}) ORDER BY \"MenuItemId\" FOR UPDATE")
                    .ToDictionaryAsync(s => s.MenuItemId);
            }
            else
            {
                stocks = await _context.Stock
                    .Where(s => orderedItemIds.Contains(s.MenuItemId))
                    .OrderBy(s => s.MenuItemId)
                    .ToDictionaryAsync(s => s.MenuItemId);
            }

            var menuItems = await _context.MenuItems
                .Where(m => orderedItemIds.Contains(m.Id))
                .ToDictionaryAsync(m => m.Id);

            // 4. Validate menu items exist, are active, and have sufficient stock
            foreach (var agg in aggregatedItems)
            {
                if (!menuItems.TryGetValue(agg.MenuItemId, out var menuItem) || !menuItem.IsActive)
                {
                    await transaction.RollbackAsync();
                    return BadRequest(new { message = $"Menu item with ID {agg.MenuItemId} not found or inactive." });
                }

                if (!stocks.TryGetValue(agg.MenuItemId, out var stockItem) || stockItem.CurrentStock < agg.TotalQuantity)
                {
                    var available = stocks.TryGetValue(agg.MenuItemId, out var s) ? s.CurrentStock : 0;
                    await transaction.RollbackAsync();
                    return Conflict(new
                    {
                        message = $"Insufficient stock for '{menuItem.Name}' (ID: {menuItem.Id}). Available: {available}, Requested: {agg.TotalQuantity}."
                    });
                }
            }

            // 5. Calculate Subtotal & Total strictly using trusted database prices
            decimal subtotal = 0;
            var orderItems = new List<OrderItem>();
            var inventoryLogs = new List<InventoryLog>();

            var cashierId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var orderType = string.Equals(request.OrderType, "Takeaway", StringComparison.OrdinalIgnoreCase) ? "Takeaway" : "DineIn";

            var order = new Order
            {
                OrderType = orderType,
                CashierId = cashierId,
                CreatedAt = DateTime.UtcNow
            };

            foreach (var reqItem in request.Items)
            {
                var menuItem = menuItems[reqItem.MenuItemId];
                var linePrice = menuItem.Price * reqItem.Quantity;
                subtotal += linePrice;

                var orderItem = new OrderItem
                {
                    Order = order,
                    MenuItemId = menuItem.Id,
                    Quantity = reqItem.Quantity,
                    UnitPrice = menuItem.Price // Trusted database price snapshot
                };
                orderItems.Add(orderItem);
            }

            if (request.CashTendered < subtotal)
            {
                await transaction.RollbackAsync();
                return BadRequest(new
                {
                    message = $"Cash tendered (₱{request.CashTendered:F2}) is less than total due (₱{subtotal:F2})."
                });
            }

            // 6. Deduct inventory per aggregated item and append SALE inventory movement logs
            foreach (var agg in aggregatedItems)
            {
                var stockItem = stocks[agg.MenuItemId];
                if (stockItem.CurrentStock < agg.TotalQuantity)
                {
                    await transaction.RollbackAsync();
                    return Conflict(new
                    {
                        message = $"Insufficient stock for ID {agg.MenuItemId} during checkout deduction."
                    });
                }

                stockItem.CurrentStock -= agg.TotalQuantity;

                inventoryLogs.Add(new InventoryLog
                {
                    MenuItemId = agg.MenuItemId,
                    EventType = "SALE",
                    Quantity = -agg.TotalQuantity,
                    ReasonCode = "SALE_CHECKOUT",
                    Notes = $"POS Checkout order item ({agg.TotalQuantity} units)",
                    UserId = cashierId,
                    CreatedAt = DateTime.UtcNow
                });
            }

            order.Subtotal = subtotal;
            order.Tax = 0.00m; // Cash-only single branch
            order.Total = subtotal;
            order.CashTendered = request.CashTendered;
            order.ChangeDue = request.CashTendered - subtotal;
            order.OrderItems = orderItems;

            await _context.Orders.AddAsync(order);
            await _context.InventoryLogs.AddRangeAsync(inventoryLogs);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                success = true,
                orderId = order.Id,
                orderType = order.OrderType,
                subtotal = order.Subtotal,
                tax = order.Tax,
                total = order.Total,
                cashTendered = order.CashTendered,
                changeDue = order.ChangeDue,
                itemsCount = orderItems.Sum(oi => oi.Quantity),
                createdAt = order.CreatedAt
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "An error occurred while processing the order.", error = ex.Message });
        }
    }
}
