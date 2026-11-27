using Microsoft.AspNetCore.Mvc;
using PMS.Models;
using PMS.Services;

namespace PMS.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ProductsController : ControllerBase
{
    private readonly IProductService _productService;
    private readonly ILogger<ProductsController> _logger;

    public ProductsController(IProductService productService, ILogger<ProductsController> logger)
    {
        _productService = productService;
        _logger = logger;
    }

    [HttpGet]
    [ProducesResponseType<IReadOnlyList<Product>>(StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<Product>> GetAll([FromQuery] string? search, [FromQuery] string? category)
    {
        var items = _productService.GetAll(search, category);
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType<Product>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public ActionResult<Product> GetById(int id)
    {
        var product = _productService.GetById(id);
        return product is null ? NotFoundProblem(id) : Ok(product);
    }

    [HttpPost]
    [ProducesResponseType<Product>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public ActionResult<Product> Create([FromBody] ProductInput input)
    {
        var created = _productService.Create(input);
        _logger.LogInformation("Created product {ProductId} ({ProductName})", created.Id, created.Name);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public IActionResult Update(int id, [FromBody] ProductInput input)
    {
        if (!_productService.Update(id, input))
        {
            return NotFoundProblem(id);
        }

        _logger.LogInformation("Updated product {ProductId}", id);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public IActionResult Delete(int id)
    {
        if (!_productService.Delete(id))
        {
            return NotFoundProblem(id);
        }

        _logger.LogInformation("Deleted product {ProductId}", id);
        return NoContent();
    }

    private ObjectResult NotFoundProblem(int id) => Problem(
        statusCode: StatusCodes.Status404NotFound,
        title: "Product not found",
        detail: $"No product with ID {id} exists.");
}
