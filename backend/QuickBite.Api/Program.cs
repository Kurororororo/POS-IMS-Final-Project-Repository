using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QuickBite.Api.Data;
using QuickBite.Api.Models;
using QuickBite.Api.Services;

// Load .env file into environment if present
var candidateEnvPaths = new[]
{
    Path.Combine(Directory.GetCurrentDirectory(), ".env"),
    Path.Combine(AppContext.BaseDirectory, ".env"),
    Path.Combine(Directory.GetCurrentDirectory(), "backend", "QuickBite.Api", ".env"),
    Path.Combine(Directory.GetParent(Directory.GetCurrentDirectory())?.FullName ?? "", ".env"),
    Path.Combine(Directory.GetParent(Directory.GetCurrentDirectory())?.FullName ?? "", "backend", "QuickBite.Api", ".env")
};
foreach (var path in candidateEnvPaths)
{
    if (File.Exists(path))
    {
        foreach (var line in File.ReadAllLines(path))
        {
            var trimmed = line.Trim();
            if (string.IsNullOrWhiteSpace(trimmed) || trimmed.StartsWith('#')) continue;
            var parts = trimmed.Split('=', 2);
            if (parts.Length == 2)
            {
                var key = parts[0].Trim();
                var val = parts[1].Trim();
                if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(key)))
                {
                    Environment.SetEnvironmentVariable(key, val);
                }
            }
        }
        break;
    }
}

var builder = WebApplication.CreateBuilder(args);

// Configure forwarded headers for Render / Docker reverse proxy (SSL termination)
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedFor |
                               Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

// 1. Relational Database (Supabase PostgreSQL via Npgsql)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
                       ?? builder.Configuration["DATABASE_URL"]
                       ?? Environment.GetEnvironmentVariable("DATABASE_URL")
                       ?? "Host=localhost;Database=quickbite_dev;Username=postgres;Password=postgres";

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

// 2. ASP.NET Core Identity Configuration
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    // Friendly password policy for quick terminal checkout
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;

    // User settings
    options.User.RequireUniqueEmail = true;

    // Lockout settings: 5 failed attempts locks account for 5 minutes
    options.Lockout.AllowedForNewUsers = true;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    options.Lockout.MaxFailedAccessAttempts = 5;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// 3. JWT Authentication Configuration
var jwtConfig = builder.Configuration.GetSection("Jwt");
var secretKey = jwtConfig["Key"];
if (string.IsNullOrWhiteSpace(secretKey) || secretKey.StartsWith("SET_VIA"))
    throw new InvalidOperationException(
        "Jwt:Key is not configured. Set it with dotnet user-secrets or the Jwt__Key environment variable.");

if (builder.Environment.IsProduction())
{
    var knownInsecureKeys = new[]
    {
        "QuickBiteSuperSecretSecurityKey2026_HighContrastIndustrialPosIms!",
        "YOUR_SECURE_RANDOM_256_BIT_SECRET_KEY_MINIMUM_32_CHARACTERS",
        "SET_VIA_USER_SECRETS_OR_ENVIRONMENT_VARIABLE"
    };

    if (knownInsecureKeys.Any(k => string.Equals(secretKey, k, StringComparison.OrdinalIgnoreCase)))
    {
        throw new InvalidOperationException("Production security violation: Default or demonstration JWT keys cannot be used in a production environment.");
    }
}

var keyBytes = Encoding.UTF8.GetBytes(secretKey);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(keyBytes),
        ValidateIssuer = true,
        ValidIssuer = jwtConfig["Issuer"] ?? "QuickBiteAuth",
        ValidateAudience = true,
        ValidAudience = jwtConfig["Audience"] ?? "QuickBiteClient",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            // If token wasn't provided in Authorization header, extract from HttpOnly cookie
            if (string.IsNullOrEmpty(context.Token) &&
                context.Request.Cookies.TryGetValue("qb_jwt", out var cookieToken))
            {
                context.Token = cookieToken;
            }
            return Task.CompletedTask;
        },
        OnTokenValidated = async context =>
        {
            var userManager = context.HttpContext.RequestServices.GetRequiredService<UserManager<ApplicationUser>>();
            var userId = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? context.Principal?.FindFirstValue("sub");

            if (string.IsNullOrEmpty(userId))
            {
                context.Fail("Unauthorized: Missing user identifier claim.");
                return;
            }

            var user = await userManager.FindByIdAsync(userId);
            if (user == null || !user.IsActive)
            {
                context.Fail("Unauthorized: Operator account is inactive or disabled.");
            }
        }
    };
});

builder.Services.AddAuthorization();

// 4. Custom Application Services
builder.Services.AddScoped<ITokenService, TokenService>();

// 5. CORS for React Frontend (Vite & Vercel)
// Strict exact-origin allowlist: No wildcard domains when AllowCredentials() is enabled.
var rawOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? Environment.GetEnvironmentVariable("ALLOWED_ORIGINS")?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    ?? new[]
    {
        "https://pos-ims-final-project-repository.vercel.app",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:4173",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:4173"
    };

var allowedOrigins = rawOrigins
    .Where(o => !string.IsNullOrWhiteSpace(o) && o != "*")
    .Select(o => o.TrimEnd('/'))
    .Distinct()
    .ToArray();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// 6. Swagger Documentation
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Forward headers from reverse proxies (Render SSL termination)
app.UseForwardedHeaders();

if (args.Contains("--reset-blank-slate"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.InventoryLogs.RemoveRange(db.InventoryLogs);
    db.OrderItems.RemoveRange(db.OrderItems);
    db.Orders.RemoveRange(db.Orders);
    await db.SaveChangesAsync();
    Console.WriteLine("BLANK_SLATE_SUCCESS");
    return;
}

// 7. Ensure Relational Database and Seed Initial Roles & Users
await DbSeeder.SeedAsync(app.Services, app.Environment.IsDevelopment());

// 8. Swagger Middleware (Accessible at /swagger in Development only)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "QuickBite POS-IMS API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// 9. Root Landing Page at http://localhost:5000
app.MapGet("/", () => Results.Content(GetLandingPageHtml(app.Environment.IsDevelopment()), "text/html"));

// Health check endpoint
app.MapGet("/api/health", () => Results.Ok(new
{
    status = "Healthy",
    service = "QuickBite POS & IMS API",
    identity = "ASP.NET Core Identity (Supabase PostgreSQL)",
    timestamp = DateTime.UtcNow
}));

app.MapControllers();

app.Run();

static string GetLandingPageHtml(bool isDevelopment) => $$"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QuickBite API · ASP.NET Core Identity & JWT</title>
  <style>
    :root {
      --qb-black: #000000;
      --qb-blue: #2563eb;
      --qb-gray: #64748b;
      --qb-font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --qb-mono: 'JetBrains Mono', Consolas, monospace;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: var(--qb-font);
      background-color: #f8fafc;
      color: #000000;
      -webkit-font-smoothing: antialiased;
    }
    header {
      background-color: #000000;
      color: #ffffff;
      padding: 16px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #000000;
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge {
      background-color: var(--qb-blue);
      color: #ffffff;
      font-weight: 800;
      font-size: 13px;
      padding: 4px 8px;
    }
    .brand-title {
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 0.5px;
    }
    .status-pill {
      font-family: var(--qb-mono);
      font-size: 11px;
      font-weight: 800;
      background-color: #16a34a;
      color: #ffffff;
      padding: 4px 10px;
      letter-spacing: 0.5px;
    }
    main {
      max-width: 900px;
      margin: 36px auto;
      padding: 0 20px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .card {
      border: 1.5px solid #000000;
      background-color: #ffffff;
      padding: 28px 32px;
    }
    h1 {
      font-size: 24px;
      font-weight: 900;
      margin: 0 0 8px 0;
      text-transform: uppercase;
      letter-spacing: -0.5px;
    }
    p {
      color: var(--qb-gray);
      font-size: 13.5px;
      margin: 0 0 20px 0;
      line-height: 1.5;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    .metric {
      border: 1px solid #000000;
      padding: 14px;
      background: #ffffff;
    }
    .metric-label {
      font-size: 10px;
      font-weight: 800;
      color: var(--qb-gray);
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .metric-value {
      font-size: 13px;
      font-weight: 900;
      font-family: var(--qb-mono);
    }
    .actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn {
      padding: 12px 20px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      border: 1.5px solid #000000;
    }
    .btn-primary {
      background-color: var(--qb-blue);
      color: #ffffff;
      border-color: var(--qb-blue);
    }
    .btn-outline {
      background-color: #ffffff;
      color: #000000;
    }
    .test-box {
      border: 1.5px solid #000000;
      background-color: #ffffff;
      padding: 24px;
    }
    .test-output {
      background: #000000;
      color: #10b981;
      font-family: var(--qb-mono);
      font-size: 12px;
      padding: 16px;
      margin-top: 14px;
      white-space: pre-wrap;
      word-break: break-all;
      max-height: 260px;
      overflow-y: auto;
      border: 1px solid #000000;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand-group">
      <span class="badge">QB</span>
      <span class="brand-title">QUICKBITE API SERVER</span>
    </div>
    <div class="status-pill">● ACTIVE // PORT 5000</div>
  </header>

  <main>
    <div class="card">
      <h1>ASP.NET Core Identity & JWT Backend</h1>
      <p>
        The relational identity database is operational. JWT authentication tokens are signed with HMAC-SHA256 and verified through ASP.NET Core Bearer middleware.
      </p>

      <div class="grid">
        <div class="metric">
          <div class="metric-label">Relational Database</div>
          <div class="metric-value">Supabase PostgreSQL (Npgsql)</div>
        </div>
        <div class="metric">
          <div class="metric-label">Authentication</div>
          <div class="metric-value">ASP.NET Core Identity (JWT)</div>
        </div>
        <div class="metric">
          <div class="metric-label">Identity Roles</div>
          <div class="metric-value">Cashier · Manager</div>
        </div>
      </div>

      <div class="actions">
        <a href="/swagger" class="btn btn-primary" target="_blank">📘 Open Swagger UI (/swagger)</a>
        <a href="http://localhost:5173" class="btn btn-outline" target="_blank">🛒 Launch React Frontend (Port 5173)</a>
        <a href="/api/health" class="btn btn-outline" target="_blank">🩺 Health Endpoint (/api/health)</a>
      </div>
    </div>

    {{(isDevelopment ? """
    <div class="test-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <strong style="font-size:13px; text-transform:uppercase;">Development JWT Authentication Tester:</strong>
        <span style="font-size:11px; color:#64748b; font-family:var(--qb-mono);">POST /api/auth/login</span>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <input id="testEmail" type="text" placeholder="Username or Email" style="padding:8px 12px; border:1.5px solid #000; font-family:var(--qb-mono); font-size:12px; flex:1;" value="cashier@quickbite.internal" />
        <input id="testPassword" type="password" placeholder="Password" style="padding:8px 12px; border:1.5px solid #000; font-family:var(--qb-mono); font-size:12px; flex:1;" />
        <button class="btn btn-primary" onclick="testLoginManual()">Authenticate</button>
      </div>
      <div class="test-output" id="output">Enter credentials and click Authenticate to test token issuance.</div>
    </div>
    """ : """
    <div class="test-box">
      <strong style="font-size:13px; text-transform:uppercase;">Security Notice:</strong>
      <p style="margin-top:8px; font-size:12px; color:#64748b; margin-bottom:0;">Interactive test console is restricted to local development environments.</p>
    </div>
    """)}}
  </main>

  <script>
    async function testLoginManual() {
      const email = document.getElementById('testEmail') ? document.getElementById('testEmail').value.trim() : '';
      const password = document.getElementById('testPassword') ? document.getElementById('testPassword').value : '';
      const output = document.getElementById('output');
      if (!output) return;
      if (!email || !password) {
        output.innerText = 'Please enter both username/email and password.';
        return;
      }
      output.innerText = 'Calling POST /api/auth/login with credentials (' + email + ')...';
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usernameOrEmail: email, password: password, rememberWorkstation: false })
        });
        const data = await res.json();
        output.innerText = JSON.stringify(data, null, 2);
      } catch (err) {
        output.innerText = 'Error: ' + err.message;
      }
    }
  </script>
</body>
</html>
""";

public partial class Program { }
