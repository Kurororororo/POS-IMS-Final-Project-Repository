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

        // 1. Begin atomic transaction
        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // Gather all requested items and their stock
            var requestedIds = request.Items.Select(i => i.MenuItemId).Distinct().ToList();
            var menuItems = await _context.MenuItems
                .Include(m => m.Stock)
                .Where(m => requestedIds.Contains(m.Id))
                .ToDictionaryAsync(m => m.Id);

            foreach (var reqItem in request.Items)
            {
                if (!menuItems.TryGetValue(reqItem.MenuItemId, out var menuItem) || !menuItem.IsActive)
                {
                    return NotFound(new { message = $"Menu item with ID {reqItem.MenuItemId} not found or inactive." });
                }

                var currentStock = menuItem.Stock?.CurrentStock ?? 0;
                if (currentStock < reqItem.Quantity)
                {
                    await transaction.RollbackAsync();
                    return Conflict(new
                    {
                        message = $"Insufficient stock for '{menuItem.Name}' (ID: {menuItem.Id}). Available: {currentStock}, Requested: {reqItem.Quantity}."
                    });
                }
            }

            // Calculate Subtotal & Total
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

                // Deduct stock
                menuItem.Stock!.CurrentStock -= reqItem.Quantity;

                var orderItem = new OrderItem
                {
                    Order = order,
                    MenuItemId = menuItem.Id,
                    Quantity = reqItem.Quantity,
                    UnitPrice = menuItem.Price
                };
                orderItems.Add(orderItem);

                inventoryLogs.Add(new InventoryLog
                {
                    MenuItemId = menuItem.Id,
                    EventType = "SALE",
                    Quantity = -reqItem.Quantity,
                    ReasonCode = "SALE_CHECKOUT",
                    Notes = $"POS Checkout order item",
                    UserId = cashierId,
                    CreatedAt = DateTime.UtcNow
                });
            }

            if (request.CashTendered < subtotal)
            {
                await transaction.RollbackAsync();
                return BadRequest(new
                {
                    message = $"Cash tendered (₱{request.CashTendered:F2}) is less than total due (₱{subtotal:F2})."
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
