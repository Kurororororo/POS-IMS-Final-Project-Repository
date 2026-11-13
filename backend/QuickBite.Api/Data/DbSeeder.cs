using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Models;

namespace QuickBite.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider, bool isDevelopment = true)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        // 1. Seed Identity Roles (Manager, Cashier ONLY)
        foreach (var role in UserRoles.AllRoles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // 2. Seed One Manager and One Cashier Account (Development Environments Only)
        if (isDevelopment)
        {
            var seedUsers = new[]
            {
                new
                {
                    Email = "manager@quickbite.internal",
                    Name = "Store Manager",
                    EmployeeCode = "MGR-001",
                    Role = UserRoles.Manager,
                    TerminalLocation = "Store #842 - Managerial Console",
                    Password = "Password123!"
                },
                new
                {
                    Email = "cashier@quickbite.internal",
                    Name = "Cashier Operator",
                    EmployeeCode = "CSH-001",
                    Role = UserRoles.Cashier,
                    TerminalLocation = "Store #842 - Register 04 (Front Counter)",
                    Password = "Password123!"
                }
            };

            foreach (var seed in seedUsers)
            {
                var user = await userManager.FindByEmailAsync(seed.Email)
                           ?? await userManager.FindByNameAsync(seed.Email);

                if (user == null)
                {
                    user = new ApplicationUser
                    {
                        UserName = seed.Email,
                        Email = seed.Email,
                        Name = seed.Name,
                        EmployeeCode = seed.EmployeeCode,
                        TerminalLocation = seed.TerminalLocation,
                        IsActive = true,
                        EmailConfirmed = true,
                        CreatedAt = DateTime.UtcNow
                    };

                    var result = await userManager.CreateAsync(user, seed.Password);
                    if (result.Succeeded)
                    {
                        await userManager.AddToRoleAsync(user, seed.Role);
                    }
                }
                else
                {
                    // Ensure proper role assignment
                    var userRoles = await userManager.GetRolesAsync(user);
                    if (!userRoles.Contains(seed.Role))
                    {
                        await userManager.AddToRoleAsync(user, seed.Role);
                    }
                }
            }
        }
        else
        {
            // Production Bootstrap: Create initial manager ONLY IF no manager exists yet
            var existingManagers = await userManager.GetUsersInRoleAsync(UserRoles.Manager);
            if (!existingManagers.Any())
            {
                var bootstrapEmail = Environment.GetEnvironmentVariable("BOOTSTRAP_MANAGER_EMAIL")?.Trim();
                var bootstrapPassword = Environment.GetEnvironmentVariable("BOOTSTRAP_MANAGER_PASSWORD");

                // Silently skip if variables are missing or password fails basic strength checks
                if (!string.IsNullOrWhiteSpace(bootstrapEmail) &&
                    bootstrapEmail.Contains('@') &&
                    !string.IsNullOrWhiteSpace(bootstrapPassword) &&
                    bootstrapPassword.Length >= 8 &&
                    bootstrapPassword.Any(char.IsDigit))
                {
                    var manager = new ApplicationUser
                    {
                        UserName = bootstrapEmail,
                        Email = bootstrapEmail,
                        Name = "Initial Manager",
                        EmployeeCode = "MGR-PROD-001",
                        TerminalLocation = "Manager Console",
                        IsActive = true,
                        EmailConfirmed = true,
                        CreatedAt = DateTime.UtcNow
                    };

                    var result = await userManager.CreateAsync(manager, bootstrapPassword);
                    if (result.Succeeded)
                    {
                        await userManager.AddToRoleAsync(manager, UserRoles.Manager);
                    }
                }
            }
        }

        // 3. Seed Menu Items (3 Set Meals, 3 Sides, 3 Beverages) + Starting Stock & Reorder Par
        if (!await context.MenuItems.AnyAsync())
        {
            var initialItems = new[]
            {
                // 3 Set Meals
                new { Name = "Classic Burger Combo", Category = "SetMeal", Price = 279.00m, Stock = 40, Par = 15 },
                new { Name = "Double Bacon Meal", Category = "SetMeal", Price = 429.00m, Stock = 30, Par = 15 },
                new { Name = "Crispy Chicken Combo", Category = "SetMeal", Price = 299.00m, Stock = 35, Par = 15 },

                // 3 Sides
                new { Name = "Crispy French Fries (L)", Category = "Side", Price = 95.00m, Stock = 50, Par = 20 },
                new { Name = "Waffle Cut Potatoes", Category = "Side", Price = 115.00m, Stock = 45, Par = 20 },
                new { Name = "Coleslaw & Onion Rings", Category = "Side", Price = 125.00m, Stock = 40, Par = 15 },

                // 3 Beverages
                new { Name = "Iced Cola Supreme (L)", Category = "Beverage", Price = 65.00m, Stock = 60, Par = 25 },
                new { Name = "House Blend Lemon Tea", Category = "Beverage", Price = 75.00m, Stock = 50, Par = 20 },
                new { Name = "Cold Brew Iced Coffee", Category = "Beverage", Price = 85.00m, Stock = 40, Par = 15 }
            };

            foreach (var item in initialItems)
            {
                var menuItem = new MenuItem
                {
                    Name = item.Name,
                    Category = item.Category,
                    Price = item.Price,
                    IsActive = true
                };

                await context.MenuItems.AddAsync(menuItem);
                await context.SaveChangesAsync(); // generate menuItem.Id

                var stock = new Stock
                {
                    MenuItemId = menuItem.Id,
                    CurrentStock = item.Stock,
                    ReorderPar = item.Par
                };

                await context.Stock.AddAsync(stock);

                // Initial stock movement log
                await context.InventoryLogs.AddAsync(new InventoryLog
                {
                    MenuItemId = menuItem.Id,
                    EventType = "STOCK_IN",
                    Quantity = item.Stock,
                    BatchTag = "SEED-INIT",
                    Notes = "Initial database seed stock",
                    CreatedAt = DateTime.UtcNow
                });
            }

            await context.SaveChangesAsync();
        }
    }
}
