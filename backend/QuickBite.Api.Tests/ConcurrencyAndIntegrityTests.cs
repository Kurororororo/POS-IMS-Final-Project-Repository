using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using QuickBite.Api.Controllers;
using QuickBite.Api.Data;
using QuickBite.Api.DTOs;
using QuickBite.Api.Models;
using Xunit;

namespace QuickBite.Api.Tests;

public class ConcurrencyAndIntegrityTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly TestWebApplicationFactory _factory;

    public ConcurrencyAndIntegrityTests(TestWebApplicationFactory factory)
    {
        _factory = factory;
    }

    private async Task<string> GetTokenAsync(string email, string password)
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = email,
            Password = password,
            RememberWorkstation = false
        });
        response.EnsureSuccessStatusCode();
        var data = await response.Content.ReadFromJsonAsync<AuthResponse>();
        return data!.Token!;
    }

    [Fact]
    public async Task ConcurrentOrders_CompetingForFinalStock_OneSucceeds_OneFailsWith409()
    {
        // 1. Create an isolated menu item with exactly 1 unit in stock
        int testItemId;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var item = new MenuItem
            {
                Name = $"Limited Edition Item {Guid.NewGuid().ToString()[..6]}",
                Category = "SetMeal",
                Price = 199.00m,
                IsActive = true
            };
            db.MenuItems.Add(item);
            await db.SaveChangesAsync();

            var stock = new Stock
            {
                MenuItemId = item.Id,
                CurrentStock = 1, // Only 1 available!
                ReorderPar = 5
            };
            db.Stock.Add(stock);
            await db.SaveChangesAsync();

            testItemId = item.Id;
        }

        var cashierToken = await GetTokenAsync("cashier@quickbite.internal", "Password123!");

        // 2. Launch two simultaneous order checkouts competing for that 1 unit
        var client1 = _factory.CreateClient();
        client1.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", cashierToken);

        var client2 = _factory.CreateClient();
        client2.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", cashierToken);

        var orderRequest = new OrdersController.CreateOrderRequest(
            OrderType: "DineIn",
            CashTendered: 500.00m,
            Items: new List<OrdersController.OrderItemRequest>
            {
                new(testItemId, 1)
            }
        );

        var task1 = client1.PostAsJsonAsync("/api/orders", orderRequest);
        var task2 = client2.PostAsJsonAsync("/api/orders", orderRequest);

        var responses = await Task.WhenAll(task1, task2);

        var statusCodes = responses.Select(r => r.StatusCode).ToList();

        // Exactly one order must succeed (200 OK) and one must be rejected (409 Conflict)
        Assert.Contains(HttpStatusCode.OK, statusCodes);
        Assert.Contains(HttpStatusCode.Conflict, statusCodes);

        // 3. Verify final stock is exactly 0 and never negative
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var finalStock = await db.Stock.FirstAsync(s => s.MenuItemId == testItemId);
            Assert.Equal(0, finalStock.CurrentStock);
        }
    }

    [Fact]
    public async Task DuplicateMenuItemIds_InSingleOrder_AreAggregatedCorrectly()
    {
        int testItemId;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var item = new MenuItem
            {
                Name = $"Combo Duplicate Aggregation {Guid.NewGuid().ToString()[..6]}",
                Category = "SetMeal",
                Price = 150.00m,
                IsActive = true
            };
            db.MenuItems.Add(item);
            await db.SaveChangesAsync();

            var stock = new Stock
            {
                MenuItemId = item.Id,
                CurrentStock = 10,
                ReorderPar = 5
            };
            db.Stock.Add(stock);
            await db.SaveChangesAsync();

            testItemId = item.Id;
        }

        var cashierToken = await GetTokenAsync("cashier@quickbite.internal", "Password123!");
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", cashierToken);

        // Send duplicate entries for the same MenuItemId: 2 units + 3 units = 5 units total
        var orderRequest = new OrdersController.CreateOrderRequest(
            OrderType: "Takeaway",
            CashTendered: 1000.00m,
            Items: new List<OrdersController.OrderItemRequest>
            {
                new(testItemId, 2),
                new(testItemId, 3)
            }
        );

        var response = await client.PostAsJsonAsync("/api/orders", orderRequest);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Verify remaining stock is 10 - 5 = 5
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var finalStock = await db.Stock.FirstAsync(s => s.MenuItemId == testItemId);
            Assert.Equal(5, finalStock.CurrentStock);

            // Verify SALE logs reflect total deducted
            var logs = await db.InventoryLogs
                .Where(l => l.MenuItemId == testItemId && l.EventType == "SALE")
                .ToListAsync();
            Assert.Equal(-5, logs.Sum(l => l.Quantity));
        }
    }

    [Fact]
    public async Task InsufficientCashTendered_RollsBack_StockUnchanged()
    {
        int testItemId;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var item = new MenuItem
            {
                Name = $"Tender Rollback Item {Guid.NewGuid().ToString()[..6]}",
                Category = "SetMeal",
                Price = 250.00m,
                IsActive = true
            };
            db.MenuItems.Add(item);
            await db.SaveChangesAsync();

            var stock = new Stock
            {
                MenuItemId = item.Id,
                CurrentStock = 10,
                ReorderPar = 5
            };
            db.Stock.Add(stock);
            await db.SaveChangesAsync();

            testItemId = item.Id;
        }

        var cashierToken = await GetTokenAsync("cashier@quickbite.internal", "Password123!");
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", cashierToken);

        // Item costs 250, but tendered only 200
        var orderRequest = new OrdersController.CreateOrderRequest(
            OrderType: "DineIn",
            CashTendered: 200.00m,
            Items: new List<OrdersController.OrderItemRequest>
            {
                new(testItemId, 1)
            }
        );

        var response = await client.PostAsJsonAsync("/api/orders", orderRequest);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        // Verify stock remains untouched at 10
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var finalStock = await db.Stock.FirstAsync(s => s.MenuItemId == testItemId);
            Assert.Equal(10, finalStock.CurrentStock);
        }
    }

    [Fact]
    public async Task WasteRegistration_ExceedingAvailableStock_FailsWithConflict_StockUnchanged()
    {
        int testItemId;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var item = new MenuItem
            {
                Name = $"Waste Test Item {Guid.NewGuid().ToString()[..6]}",
                Category = "Side",
                Price = 90.00m,
                IsActive = true
            };
            db.MenuItems.Add(item);
            await db.SaveChangesAsync();

            var stock = new Stock
            {
                MenuItemId = item.Id,
                CurrentStock = 4,
                ReorderPar = 5
            };
            db.Stock.Add(stock);
            await db.SaveChangesAsync();

            testItemId = item.Id;
        }

        var managerToken = await GetTokenAsync("manager@quickbite.internal", "Password123!");
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", managerToken);

        // Attempt to log waste of 10 units when only 4 available
        var wasteRequest = new StockController.WasteRequest(
            MenuItemId: testItemId,
            Quantity: 10,
            ReasonCode: "EXPIRED",
            Attestation: "Shift Supervisor Confirmed",
            Notes: "Expired shelf batch"
        );

        var response = await client.PostAsJsonAsync("/api/stock/waste", wasteRequest);
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);

        // Verify stock is still 4
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var finalStock = await db.Stock.FirstAsync(s => s.MenuItemId == testItemId);
            Assert.Equal(4, finalStock.CurrentStock);
        }
    }
}
