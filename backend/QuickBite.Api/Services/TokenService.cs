using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using QuickBite.Api.Models;

namespace QuickBite.Api.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _config;

    public TokenService(IConfiguration config)
    {
        _config = config;
    }

    public string GenerateJwtToken(ApplicationUser user, string role, bool rememberWorkstation)
    {
        var secretKey = _config["Jwt:Key"];
        if (string.IsNullOrWhiteSpace(secretKey) || secretKey.StartsWith("SET_VIA"))
            throw new InvalidOperationException(
                "Jwt:Key is not configured. Set it with dotnet user-secrets or the Jwt__Key environment variable.");    
        var issuer = _config["Jwt:Issuer"] ?? "QuickBiteAuth";
        var audience = _config["Jwt:Audience"] ?? "QuickBiteClient";
        var expireMinutes = rememberWorkstation ? 1440 : 480; // 24h if remembered, otherwise 8h

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.FullName),
            new(ClaimTypes.Role, role),
            new("EmployeeId", user.EmployeeId),
            new("TerminalLocation", user.TerminalLocation)
        };

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddMinutes(expireMinutes),
            Issuer = issuer,
            Audience = audience,
            SigningCredentials = credentials
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return tokenHandler.WriteToken(token);
    }
}
