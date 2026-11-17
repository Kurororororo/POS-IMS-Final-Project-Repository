using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuickBite.Api.DTOs;
using QuickBite.Api.Models;
using QuickBite.Api.Services;

namespace QuickBite.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly ITokenService _tokenService;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        ITokenService tokenService,
        IWebHostEnvironment environment)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
        _environment = environment;
    }

    /// <summary>
    /// Authenticates operator credentials, sets an HttpOnly JWT cookie, and returns operator profile.
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        try
        {
            // Missing input check: 400 + "Please fill in all fields"
            if (request == null ||
                string.IsNullOrWhiteSpace(request.UsernameOrEmail) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new AuthResponse
                {
                    Success = false,
                    Message = "Please fill in all fields"
                });
            }

            var input = request.UsernameOrEmail.Trim();

            // 1. Search by Email, UserName, or Employee ID
            var user = await _userManager.FindByEmailAsync(input)
                       ?? await _userManager.FindByNameAsync(input)
                       ?? await _userManager.Users.FirstOrDefaultAsync(u => u.EmployeeId.ToLower() == input.ToLower());

            if (user == null)
            {
                // Combined message to prevent email enumeration
                return Unauthorized(new AuthResponse
                {
                    Success = false,
                    Message = "Invalid email or password"
                });
            }

            // Check if account is locked out before attempting sign in: 423 Locked
            if (await _userManager.IsLockedOutAsync(user))
            {
                return StatusCode(StatusCodes.Status423Locked, new AuthResponse
                {
                    Success = false,
                    Message = "Account is locked due to too many failed attempts. Please try again later."
                });
            }

            // Account active status guard: combined message to prevent enumeration
            if (!user.IsActive)
            {
                return Unauthorized(new AuthResponse
                {
                    Success = false,
                    Message = "Invalid email or password"
                });
            }

            // 2. Validate Password with Identity (enable lockout counting on failure)
            var signInResult = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);

            if (signInResult.IsLockedOut)
            {
                return StatusCode(StatusCodes.Status423Locked, new AuthResponse
                {
                    Success = false,
                    Message = "Account is locked due to too many failed attempts. Please try again later."
                });
            }

            if (!signInResult.Succeeded)
            {
                return Unauthorized(new AuthResponse
                {
                    Success = false,
                    Message = "Invalid email or password"
                });
            }

            // Reset failed attempt counter upon successful authentication
            await _userManager.ResetAccessFailedCountAsync(user);

            // 3. Retrieve Assigned Role
            var roles = await _userManager.GetRolesAsync(user);
            var primaryRole = roles.FirstOrDefault() ?? UserRoles.Cashier;

            // 4. Issue JWT Token
            var token = _tokenService.GenerateJwtToken(user, primaryRole, request.RememberWorkstation);

            // 5. Append HttpOnly, Secure, SameSite cookie
            var isDev = _environment.IsDevelopment();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = !isDev || Request.IsHttps,
                SameSite = (!isDev || Request.IsHttps) ? SameSiteMode.None : SameSiteMode.Lax,
                Expires = request.RememberWorkstation
                    ? DateTimeOffset.UtcNow.AddHours(24)
                    : DateTimeOffset.UtcNow.AddHours(8),
                Path = "/",
                IsEssential = true
            };

            Response.Cookies.Append("qb_jwt", token, cookieOptions);

            return Ok(new AuthResponse
            {
                Success = true,
                Message = "Authentication successful",
                Token = null, // Token is exclusively transmitted via HttpOnly cookie; never exposed in response body
                Role = primaryRole,
                User = new UserProfileDto
                {
                    Id = user.Id,
                    Name = user.FullName,
                    Role = primaryRole,
                    Email = user.Email ?? string.Empty,
                    EmpId = user.EmployeeId,
                    TerminalLocation = user.TerminalLocation
                }
            });
        }
        catch (Exception)
        {
            // Server error: 500 + "Something went wrong. Please try again."
            return StatusCode(StatusCodes.Status500InternalServerError, new AuthResponse
            {
                Success = false,
                Message = "Something went wrong. Please try again."
            });
        }
    }

    /// <summary>
    /// Clears the operator session by expiring the HttpOnly JWT cookie.
    /// </summary>
    [HttpPost("logout")]
    public IActionResult Logout()
    {
        var isDev = _environment.IsDevelopment();
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = !isDev || Request.IsHttps,
            SameSite = (!isDev || Request.IsHttps) ? SameSiteMode.None : SameSiteMode.Lax,
            Path = "/",
            Expires = DateTimeOffset.UtcNow.AddDays(-1)
        };

        Response.Cookies.Delete("qb_jwt", cookieOptions);

        return Ok(new AuthResponse
        {
            Success = true,
            Message = "Logged out successfully"
        });
    }

    /// <summary>
    /// Registers a new operator profile into ASP.NET Core Identity relational database.
    /// Restricted strictly to authenticated Managers only.
    /// </summary>
    [HttpPost("register")]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new AuthResponse
            {
                Success = false,
                Message = "Validation failed on registration payload."
            });
        }

        // Check if email already registered
        var existingEmail = await _userManager.FindByEmailAsync(request.Email);
        if (existingEmail != null)
        {
            return Conflict(new AuthResponse
            {
                Success = false,
                Message = $"An operator account with email '{request.Email}' already exists."
            });
        }

        // Check if Employee ID already registered
        var existingEmp = await _userManager.Users.AnyAsync(u => u.EmployeeId.ToLower() == request.EmployeeId.ToLower());
        if (existingEmp)
        {
            return Conflict(new AuthResponse
            {
                Success = false,
                Message = $"An operator account with Employee ID '{request.EmployeeId}' already exists."
            });
        }

        var normalizedRole = UserRoles.NormalizeRole(request.Role);

        var newUser = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FullName = request.FullName,
            EmployeeId = request.EmployeeId,
            TerminalLocation = request.TerminalLocation,
            IsActive = true,
            EmailConfirmed = true,
            CreatedAt = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(newUser, request.Password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            return BadRequest(new AuthResponse
            {
                Success = false,
                Message = $"Registration failed: {errors}"
            });
        }

        await _userManager.AddToRoleAsync(newUser, normalizedRole);

        return Ok(new AuthResponse
        {
            Success = true,
            Message = $"Operator profile registered successfully for role: {normalizedRole}",
            User = new UserProfileDto
            {
                Id = newUser.Id,
                Name = newUser.FullName,
                Role = normalizedRole,
                Email = newUser.Email,
                EmpId = newUser.EmployeeId,
                TerminalLocation = newUser.TerminalLocation
            }
        });
    }

    /// <summary>
    /// Validates the current operator session from the provided JWT Bearer token.
    /// </summary>
    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return NotFound();
        }

        var roles = await _userManager.GetRolesAsync(user);

        return Ok(new UserProfileDto
        {
            Id = user.Id,
            Name = user.FullName,
            Role = roles.FirstOrDefault() ?? UserRoles.Cashier,
            Email = user.Email ?? string.Empty,
            EmpId = user.EmployeeId,
            TerminalLocation = user.TerminalLocation
        });
    }

    /// <summary>
    /// Returns available system operator roles.
    /// </summary>
    [HttpGet("roles")]
    public ActionResult<IEnumerable<string>> GetRoles()
    {
        return Ok(UserRoles.AllRoles);
    }
}
