namespace QuickBite.Api.Models;

public static class UserRoles
{
    public const string Manager = "Manager";
    public const string Cashier = "Cashier";

    public static readonly string[] AllRoles = [Manager, Cashier];

    public static string NormalizeRole(string? role)
    {
        if (string.IsNullOrWhiteSpace(role)) return Cashier;
        var r = role.Trim();
        if (r.Contains("MGR", StringComparison.OrdinalIgnoreCase) || 
            r.Contains("MANAGE", StringComparison.OrdinalIgnoreCase)) 
            return Manager;
        return Cashier;
    }
}
