using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace QuickBite.Api.Models;

public class Stock
{
    [Key, ForeignKey(nameof(MenuItem))]
    public int MenuItemId { get; set; }

    public int CurrentStock { get; set; } = 0;

    public int ReorderPar { get; set; } = 15;

    // Navigation
    [JsonIgnore]
    public MenuItem? MenuItem { get; set; }
}
