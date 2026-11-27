using System.Collections.Concurrent;
using PMS.Models;

namespace PMS.Services;

/// <summary>
/// Thread-safe in-memory catalog service seeded with starter inventory items.
/// </summary>
public sealed class InMemoryProductService : IProductService
{
    private readonly ConcurrentDictionary<int, Product> _catalog = new();
    private int _currentId = 5;

    public InMemoryProductService()
    {
        var now = DateTime.UtcNow;
        Seed(new Product(1, "Mechanical Keyboard", "Compact 75% tactile wireless keyboard", "Electronics", 79.99m, 18, now));
        Seed(new Product(2, "USB-C Multiport Hub", "7-in-1 aluminum adapter with HDMI and PD", "Accessories", 34.50m, 42, now));
        Seed(new Product(3, "Ergonomic Laptop Stand", "Foldable aluminum riser for 13-16 inch laptops", "Workspace", 29.00m, 27, now));
        Seed(new Product(4, "Studio Desk Mat", "Water-resistant stitched felt desk pad", "Workspace", 18.75m, 64, now));
        Seed(new Product(5, "Wireless Presenter", "Rechargeable laser pointer with USB receiver", "Electronics", 22.99m, 15, now));
    }

    public IReadOnlyList<Product> GetAll(string? search = null, string? category = null)
    {
        IEnumerable<Product> query = _catalog.Values;

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var trimmedCategory = category.Trim();
            query = query.Where(p => p.Category.Equals(trimmedCategory, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(p =>
                p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                (p.Description?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false) ||
                p.Category.Contains(term, StringComparison.OrdinalIgnoreCase));
        }

        return query.OrderBy(p => p.Id).ToArray();
    }

    public Product? GetById(int id)
    {
        return _catalog.TryGetValue(id, out var product) ? product : null;
    }

    public Product Create(ProductInput input)
    {
        var id = Interlocked.Increment(ref _currentId);
        var product = BuildProduct(id, input);
        _catalog[id] = product;
        return product;
    }

    public bool Update(int id, ProductInput input)
    {
        if (!_catalog.TryGetValue(id, out var existing))
        {
            return false;
        }

        var updated = BuildProduct(id, input);
        return _catalog.TryUpdate(id, updated, existing);
    }

    public bool Delete(int id)
    {
        return _catalog.TryRemove(id, out _);
    }

    private void Seed(Product product) => _catalog[product.Id] = product;

    private static Product BuildProduct(int id, ProductInput input)
    {
        var category = string.IsNullOrWhiteSpace(input.Category) ? "General" : input.Category.Trim();
        var description = string.IsNullOrWhiteSpace(input.Description) ? null : input.Description.Trim();

        return new Product(
            Id: id,
            Name: input.Name.Trim(),
            Description: description,
            Category: category,
            Price: input.Price,
            StockQuantity: input.StockQuantity,
            LastUpdatedUtc: DateTime.UtcNow);
    }
}
