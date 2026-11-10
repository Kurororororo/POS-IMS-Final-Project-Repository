using QuickBite.Api.Models;

namespace QuickBite.Api.DTOs;

public class CompleteOrderRequest
{
    public string CashierUserId { get; set; } = string.Empty;
    public OrderType OrderType { get; set; } = OrderType.DINE_IN;
    public decimal CashTendered { get; set; }
    public List<OrderItemRequest> Items { get; set; } = new();
}

public class OrderItemRequest
{
    public string MealId { get; set; } = string.Empty;
    public int Quantity { get; set; }
}
