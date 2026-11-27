# Product Management System (PMS) — Lab 10

An ASP.NET Core Web API and interactive web dashboard for managing product inventory. Data is stored in a thread-safe in-memory catalog (`ConcurrentDictionary<int, Product>`) seeded with starter items on startup.

## Features

- **RESTful API (`/api/products`)** with full CRUD operations, search/category filtering, and data-annotation validation (`ProblemDetails` / `ValidationProblemDetails`).
- **Service-Layer Architecture** using `IProductService` and `InMemoryProductService` via dependency injection.
- **Interactive Web Dashboard** served directly from `wwwroot/` at `http://localhost:5145` for browsing, searching, filtering, adding, editing, and deleting products.

## Running the Project

From the project folder, run:

```powershell
dotnet run
```

Then open `http://localhost:5145` in your browser for the dashboard, or use `PMS.http` in Visual Studio Code / Visual Studio to test the API endpoints directly.

## API Endpoints

| Method | Route | Description | Success Response |
| --- | --- | --- | --- |
| `GET` | `/api/products` | List products (supports `?search=` and `?category=`) | `200 OK` |
| `GET` | `/api/products/{id}` | Get a single product by ID | `200 OK` |
| `POST` | `/api/products` | Create a new product | `201 Created` + `Location` |
| `PUT` | `/api/products/{id}` | Update an existing product | `204 No Content` |
| `DELETE` | `/api/products/{id}` | Delete a product | `204 No Content` |

### Sample Request Body (`POST` / `PUT`)

```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4GHz mouse with silent clicks",
  "category": "Accessories",
  "price": 24.99,
  "stockQuantity": 30
}
```

### Validation Rules

- `name`: required, 2–100 characters
- `description`: optional, up to 500 characters
- `category`: optional, up to 40 characters (defaults to `"General"`)
- `price`: `0.01` to `1,000,000`
- `stockQuantity`: `0` to `1,000,000`
