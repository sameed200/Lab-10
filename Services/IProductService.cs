using PMS.Models;

namespace PMS.Services;

public interface IProductService
{
    IReadOnlyList<Product> GetAll(string? search = null, string? category = null);
    Product? GetById(int id);
    Product Create(ProductInput input);
    bool Update(int id, ProductInput input);
    bool Delete(int id);
}
