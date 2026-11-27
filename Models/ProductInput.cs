using System.ComponentModel.DataAnnotations;

namespace PMS.Models;

/// <summary>
/// Input payload used when creating or updating a product.
/// </summary>
public sealed class ProductInput
{
    [Required(ErrorMessage = "Product name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 100 characters.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters.")]
    public string? Description { get; set; }

    [StringLength(40, ErrorMessage = "Category cannot exceed 40 characters.")]
    public string? Category { get; set; }

    [Range(typeof(decimal), "0.01", "1000000", ErrorMessage = "Price must be between 0.01 and 1,000,000.")]
    public decimal Price { get; set; }

    [Range(0, 1000000, ErrorMessage = "Stock quantity must be between 0 and 1,000,000.")]
    public int StockQuantity { get; set; }
}
