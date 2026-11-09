using Microsoft.AspNetCore.Identity;
using QuickBite.Api.Models;

namespace QuickBite.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        // 1. Ensure relational database and all Identity tables are created
        await context.Database.EnsureCreatedAsync();

        // 2. Seed Identity Roles
        foreach (var role in UserRoles.AllRoles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // 3. Seed Default Operators (generic names, no hardcoded persons)
        var defaultUsers = new[]
        {
            new
            {
                Email = "cashier@quickbite.internal",
                FullName = "Cashier Operator",
                EmployeeId = "EMP-9402",
                Role = UserRoles.Cashier,
                TerminalLocation = "Store #842 - Metropolis Terminal 01 (Front Register)",
                Password = "Password123!"
            },
            new
            {
                Email = "supplier@quickbite.internal",
                FullName = "Supplier Staff",
                EmployeeId = "EMP-5520",
                Role = UserRoles.SupplierStaff,
                TerminalLocation = "Store #842 - Inventory & Supplier Bay",
                Password = "Password123!"
            },
            new
            {
                Email = "manager@quickbite.internal",
                FullName = "Store Manager",
                EmployeeId = "EMP-8011",
                Role = UserRoles.StoreManager,
                TerminalLocation = "Store #842 - Managerial Station",
                Password = "Password123!"
            }
        };

        foreach (var def in defaultUsers)
        {
            var existingUser = await userManager.FindByEmailAsync(def.Email)
                               ?? await userManager.FindByNameAsync(def.Email);

            if (existingUser == null)
            {
                var newUser = new ApplicationUser
                {
                    UserName = def.Email,
                    Email = def.Email,
                    FullName = def.FullName,
                    EmployeeId = def.EmployeeId,
                    TerminalLocation = def.TerminalLocation,
                    EmailConfirmed = true,
                    CreatedAt = DateTime.UtcNow
                };

                var createRes = await userManager.CreateAsync(newUser, def.Password);
                if (createRes.Succeeded)
                {
                    await userManager.AddToRoleAsync(newUser, def.Role);
                }
            }
        }
    }
}
