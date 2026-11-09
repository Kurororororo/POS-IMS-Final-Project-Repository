namespace QuickBite.Api.Models;

public static class UserRoles
{
    public const string Cashier = "CASHIER / OP";
    public const string SupplierStaff = "SUPPLIER STAFF";
    public const string StoreManager = "STORE MGR";

    public static readonly string[] AllRoles = [Cashier, SupplierStaff, StoreManager];

    public static string NormalizeRole(string? role)
    {
        if (string.IsNullOrWhiteSpace(role)) return Cashier;
        var r = role.Trim().ToUpperInvariant();
        if (r.Contains("SUPPL") || r.Contains("STOCK") || r.Contains("INV")) return SupplierStaff;
        if (r.Contains("MGR") || r.Contains("MANAGE")) return StoreManager;
        return Cashier;
    }
}
