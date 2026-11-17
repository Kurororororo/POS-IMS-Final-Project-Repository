using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using QuickBite.Api.DTOs;
using QuickBite.Api.Models;
using Xunit;

namespace QuickBite.Api.Tests;

public class AuthSecurityTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly TestWebApplicationFactory _factory;
    private readonly HttpClient _client;

    public AuthSecurityTests(TestWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    private async Task<string> LoginAsAsync(string email, string password, bool rememberWorkstation = false)
    {
        var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = email,
            Password = password,
            RememberWorkstation = rememberWorkstation
        });

        response.EnsureSuccessStatusCode();
        var data = await response.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(data);
        Assert.Null(data.Token); // Token is no longer returned in response body

        Assert.True(response.Headers.Contains("Set-Cookie"));
        var cookies = response.Headers.GetValues("Set-Cookie");
        var jwtCookie = cookies.FirstOrDefault(c => c.StartsWith("qb_jwt="));
        Assert.NotNull(jwtCookie);

        var tokenValue = jwtCookie.Split(';')[0].Substring("qb_jwt=".Length);
        return tokenValue;
    }

    [Fact]
    public async Task AnonymousRegistration_Returns401Unauthorized()
    {
        var regRequest = new RegisterRequest
        {
            FullName = "New Cashier",
            Email = "newcashier@quickbite.internal",
            EmployeeId = "CSH-999",
            Role = "Cashier",
            Password = "Password123!"
        };

        var response = await _client.PostAsJsonAsync("/api/auth/register", regRequest);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CashierRegistration_Returns403Forbidden()
    {
        var cashierToken = await LoginAsAsync("cashier@quickbite.internal", "Password123!");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", cashierToken);

        var regRequest = new RegisterRequest
        {
            FullName = "Another Cashier",
            Email = "anothercashier@quickbite.internal",
            EmployeeId = "CSH-888",
            Role = "Cashier",
            Password = "Password123!"
        };

        var response = await _client.PostAsJsonAsync("/api/auth/register", regRequest);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task ManagerRegistration_CanRegisterAuthorizedAccounts()
    {
        var managerToken = await LoginAsAsync("manager@quickbite.internal", "Password123!");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", managerToken);

        var empId = $"CSH-TEST-{Guid.NewGuid().ToString()[..6]}";
        var regRequest = new RegisterRequest
        {
            FullName = "Authorized Registered Operator",
            Email = $"{empId.ToLower()}@quickbite.internal",
            EmployeeId = empId,
            Role = "Cashier",
            Password = "Password123!"
        };

        var response = await _client.PostAsJsonAsync("/api/auth/register", regRequest);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var result = await response.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(result);
        Assert.True(result.Success);
        Assert.Equal("Cashier", result.User?.Role);
    }

    [Fact]
    public async Task InactiveUser_CannotLogin_Returns401()
    {
        // Create an inactive user directly in Identity
        using (var scope = _factory.Services.CreateScope())
        {
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var inactiveUser = new ApplicationUser
            {
                UserName = "deactivated@quickbite.internal",
                Email = "deactivated@quickbite.internal",
                Name = "Deactivated Operator",
                EmployeeCode = "CSH-INACTIVE",
                IsActive = false,
                EmailConfirmed = true
            };
            var createRes = await userManager.CreateAsync(inactiveUser, "Password123!");
            Assert.True(createRes.Succeeded);
            await userManager.AddToRoleAsync(inactiveUser, UserRoles.Cashier);
        }

        var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = "deactivated@quickbite.internal",
            Password = "Password123!"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(data);
        Assert.False(data.Success);
        Assert.Equal("Invalid email or password", data.Message);
    }

    [Fact]
    public async Task DeactivatedUser_ExistingJwtToken_CannotAccessProtectedEndpoints()
    {
        // 1. Create active user
        string testEmail = $"temp_{Guid.NewGuid().ToString()[..6]}@quickbite.internal";
        string userId;
        using (var scope = _factory.Services.CreateScope())
        {
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var user = new ApplicationUser
            {
                UserName = testEmail,
                Email = testEmail,
                Name = "Temp Cashier",
                EmployeeCode = $"EMP-{Guid.NewGuid().ToString()[..4]}",
                IsActive = true,
                EmailConfirmed = true
            };
            await userManager.CreateAsync(user, "Password123!");
            await userManager.AddToRoleAsync(user, UserRoles.Cashier);
            userId = user.Id;
        }

        // 2. Login to get a valid JWT
        var token = await LoginAsAsync(testEmail, "Password123!");

        // 3. Verify token works initially on /api/auth/me
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var initialAccess = await _client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.OK, initialAccess.StatusCode);

        // 4. Deactivate the user
        using (var scope = _factory.Services.CreateScope())
        {
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var user = await userManager.FindByIdAsync(userId);
            Assert.NotNull(user);
            user.IsActive = false;
            await userManager.UpdateAsync(user);
        }

        // 5. Attempt access to protected endpoint with previously issued token
        var subsequentAccess = await _client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, subsequentAccess.StatusCode);
    }

    [Fact]
    public async Task RememberWorkstation_AffectsJwtExpirationCorrectly()
    {
        // Login with RememberWorkstation = false -> should expire in 8 hours (~480 min)
        var token8h = await LoginAsAsync("cashier@quickbite.internal", "Password123!", rememberWorkstation: false);
        var handler = new JwtSecurityTokenHandler();
        var jwt8h = handler.ReadJwtToken(token8h);
        var duration8h = jwt8h.ValidTo - jwt8h.ValidFrom;
        Assert.InRange(duration8h.TotalHours, 7.8, 8.2);

        // Login with RememberWorkstation = true -> should expire in 24 hours (~1440 min)
        var token24h = await LoginAsAsync("cashier@quickbite.internal", "Password123!", rememberWorkstation: true);
        var jwt24h = handler.ReadJwtToken(token24h);
        var duration24h = jwt24h.ValidTo - jwt24h.ValidFrom;
        Assert.InRange(duration24h.TotalHours, 23.8, 24.2);
    }

    [Fact]
    public async Task Login_WithMissingFields_Returns400()
    {
        var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = "",
            Password = ""
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(data);
        Assert.Equal("Please fill in all fields", data.Message);
    }

    [Fact]
    public async Task Login_WithWrongPassword_Returns401()
    {
        var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = "cashier@quickbite.internal",
            Password = "WrongPassword999!"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.NotNull(data);
        Assert.Equal("Invalid email or password", data.Message);
    }

    [Fact]
    public async Task Login_SetsHttpOnlyCookie_And_LogoutDeletesIt()
    {
        var loginResponse = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest
        {
            UsernameOrEmail = "cashier@quickbite.internal",
            Password = "Password123!"
        });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        Assert.True(loginResponse.Headers.Contains("Set-Cookie"));
        var cookies = loginResponse.Headers.GetValues("Set-Cookie").ToList();
        var jwtCookie = cookies.FirstOrDefault(c => c.Contains("qb_jwt"));
        Assert.NotNull(jwtCookie);
        Assert.Contains("httponly", jwtCookie, StringComparison.OrdinalIgnoreCase);

        // Call Logout endpoint
        var logoutResponse = await _client.PostAsync("/api/auth/logout", null);
        Assert.Equal(HttpStatusCode.OK, logoutResponse.StatusCode);
        Assert.True(logoutResponse.Headers.Contains("Set-Cookie"));
        var logoutCookies = logoutResponse.Headers.GetValues("Set-Cookie").ToList();
        var expiredJwtCookie = logoutCookies.FirstOrDefault(c => c.Contains("qb_jwt"));
        Assert.NotNull(expiredJwtCookie);
    }
}
