using QuickBite.Api.Models;

namespace QuickBite.Api.Services;

public interface ITokenService
{
    string GenerateJwtToken(ApplicationUser user, string role, bool rememberWorkstation);
}
