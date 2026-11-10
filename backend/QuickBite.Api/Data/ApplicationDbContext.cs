using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.Models;

namespace QuickBite.Api.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole, string>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<Stock> Stock => Set<Stock>();
    public DbSet<InventoryLog> InventoryLogs => Set<InventoryLog>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // 1. Identity & ApplicationUser
        builder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(u => u.Name).HasMaxLength(150);
            entity.Property(u => u.EmployeeCode).HasMaxLength(50);
            entity.Property(u => u.TerminalLocation).HasMaxLength(250);

            // 1-to-many: User (Cashier) -> Orders
            entity.HasMany(u => u.Orders)
                  .WithOne(o => o.CashierUser)
                  .HasForeignKey(o => o.CashierId)
                  .OnDelete(DeleteBehavior.SetNull);

            // 1-to-many: User (Actor) -> InventoryLogs
            entity.HasMany(u => u.InventoryLogs)
                  .WithOne(l => l.User)
                  .HasForeignKey(l => l.UserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // 2. MenuItems
        builder.Entity<MenuItem>(entity =>
        {
            entity.HasKey(m => m.Id);
            entity.Property(m => m.Name).HasMaxLength(150).IsRequired();
            entity.Property(m => m.Category).HasMaxLength(50).IsRequired();
            entity.Property(m => m.Price).HasPrecision(18, 2);

            entity.HasOne(m => m.Stock)
                  .WithOne(s => s.MenuItem)
                  .HasForeignKey<Stock>(s => s.MenuItemId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(m => m.OrderItems)
                  .WithOne(oi => oi.MenuItem)
                  .HasForeignKey(oi => oi.MenuItemId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(m => m.InventoryLogs)
                  .WithOne(l => l.MenuItem)
                  .HasForeignKey(l => l.MenuItemId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 3. Stock
        builder.Entity<Stock>(entity =>
        {
            entity.HasKey(s => s.MenuItemId);
        });

        // 4. Orders
        builder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);
            entity.Property(o => o.OrderType).HasMaxLength(20).IsRequired();
            entity.Property(o => o.Subtotal).HasPrecision(18, 2);
            entity.Property(o => o.Tax).HasPrecision(18, 2);
            entity.Property(o => o.Total).HasPrecision(18, 2);
            entity.Property(o => o.CashTendered).HasPrecision(18, 2);
            entity.Property(o => o.ChangeDue).HasPrecision(18, 2);

            entity.HasMany(o => o.OrderItems)
                  .WithOne(oi => oi.Order)
                  .HasForeignKey(oi => oi.OrderId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 5. OrderItems
        builder.Entity<OrderItem>(entity =>
        {
            entity.HasKey(oi => oi.Id);
            entity.Property(oi => oi.UnitPrice).HasPrecision(18, 2);
        });

        // 6. InventoryLogs
        builder.Entity<InventoryLog>(entity =>
        {
            entity.HasKey(l => l.Id);
            entity.Property(l => l.EventType).HasMaxLength(50).IsRequired();
            entity.Property(l => l.BatchTag).HasMaxLength(100);
            entity.Property(l => l.ReasonCode).HasMaxLength(100);
            entity.Property(l => l.Notes).HasMaxLength(500);
            entity.Property(l => l.Attestation).HasMaxLength(500);
        });
    }
}
