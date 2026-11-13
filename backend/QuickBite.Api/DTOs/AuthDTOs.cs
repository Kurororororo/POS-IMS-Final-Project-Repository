using System.ComponentModel.DataAnnotations;

namespace QuickBite.Api.DTOs;

public class LoginRequest
{
    [Required]
    public string UsernameOrEmail { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;

    public bool RememberWorkstation { get; set; } = false;
}

public class RegisterRequest
{
    [Required]
    public string FullName { get; set; } = string.Empty;

    [Required]
    public string EmployeeId { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public string Role { get; set; } = "Cashier";

    public string TerminalLocation { get; set; } = "Store #842 - Metropolis Terminal 01 (Front Register)";

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;
}

public class UserProfileDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string EmpId { get; set; } = string.Empty;
    public string TerminalLocation { get; set; } = string.Empty;
}

public class AuthResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? Token { get; set; }
    public string? Role { get; set; }
    public UserProfileDto? User { get; set; }
}
