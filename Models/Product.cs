namespace PMS.Models;

/// <summary>
/// Represents a product item stored in the inventory catalog.
/// </summary>
public sealed record Product(
    int Id,
    string Name,
    string? Description,
    string Category,
    decimal Price,
    int StockQuantity,
    DateTime LastUpdatedUtc);
