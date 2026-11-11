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

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        ITokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
    }

    /// <summary>
    /// Authenticates operator credentials and returns a cryptographically signed JWT.
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new AuthResponse
            {
                Success = false,
                Message = "Invalid request payload."
            });
        }

        var input = request.UsernameOrEmail.Trim();

        // 1. Search by Email, UserName, or Employee ID
        var user = await _userManager.FindByEmailAsync(input)
                   ?? await _userManager.FindByNameAsync(input)
                   ?? await _userManager.Users.FirstOrDefaultAsync(u => u.EmployeeId.ToLower() == input.ToLower());

        if (user == null)
        {
            return Unauthorized(new AuthResponse
            {
                Success = false,
                Message = "Invalid credentials. Operator account not found."
            });
        }

        // Account active status guard
        if (!user.IsActive)
        {
            return Unauthorized(new AuthResponse
            {
                Success = false,
                Message = "Invalid credentials. Operator account is deactivated or invalid."
            });
        }

        // 2. Validate Password with Identity
        var signInResult = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: false);
        if (!signInResult.Succeeded)
        {
            return Unauthorized(new AuthResponse
            {
                Success = false,
                Message = "Invalid credentials. Password verification failed."
            });
        }

        // 3. Retrieve Assigned Role
        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? UserRoles.Cashier;

        // 4. Issue JWT Token
        var token = _tokenService.GenerateJwtToken(user, primaryRole, request.RememberWorkstation);

        return Ok(new AuthResponse
        {
            Success = true,
            Message = "Authentication successful",
            Token = token,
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
