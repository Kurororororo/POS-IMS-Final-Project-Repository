using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using QuickBite.Api.Data;

namespace QuickBite.Api.Tests;

public class TestWebApplicationFactory : WebApplicationFactory<Program>
{
    private SqliteConnection? _masterConnection;
    private readonly string _connectionString = $"Data Source=InMemoryDb_{Guid.NewGuid():N};Mode=Memory;Cache=Shared";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Remove any EF Core / DbContext / Npgsql descriptors
            var toRemove = services.Where(d =>
                d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>) ||
                d.ServiceType == typeof(DbContextOptions) ||
                d.ServiceType == typeof(ApplicationDbContext) ||
                (d.ServiceType.FullName != null && d.ServiceType.FullName.Contains("DbContextOptionsConfiguration")) ||
                (d.ServiceType.FullName != null && d.ServiceType.FullName.Contains("Npgsql")) ||
                (d.ImplementationType?.FullName != null && d.ImplementationType.FullName.Contains("Npgsql"))
            ).ToList();

            foreach (var descriptor in toRemove)
            {
                services.Remove(descriptor);
            }

            // Create open master connection to keep shared in-memory database alive
            _masterConnection = new SqliteConnection(_connectionString);
            _masterConnection.Open();

            // Enable busy timeout so concurrent transactions wait for lock rather than instantly erroring
            using (var cmd = _masterConnection.CreateCommand())
            {
                cmd.CommandText = "PRAGMA busy_timeout = 5000;";
                cmd.ExecuteNonQuery();
            }

            services.AddDbContext<ApplicationDbContext>(options =>
            {
                options.UseSqlite(_connectionString);
            });

            // Ensure DB created and seeded for test run
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var scopedServices = scope.ServiceProvider;
            var db = scopedServices.GetRequiredService<ApplicationDbContext>();
            db.Database.EnsureCreated();
            DbSeeder.SeedAsync(scopedServices, isDevelopment: true).GetAwaiter().GetResult();
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        _masterConnection?.Dispose();
    }
}
