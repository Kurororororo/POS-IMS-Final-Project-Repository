using Microsoft.AspNetCore.Identity;

namespace QuickBite.Api.Models;

public class ApplicationUser : IdentityUser
{
    public string Name { get; set; } = string.Empty;
    public string EmployeeCode { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;

    // Compatibility properties for tokens and display
    public string FullName { get => Name; set => Name = value; }
    public string EmployeeId { get => EmployeeCode; set => EmployeeCode = value; }
    public string TerminalLocation { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<InventoryLog> InventoryLogs { get; set; } = new List<InventoryLog>();
}
