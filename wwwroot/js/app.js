const API_BASE = "/api/products";

const elements = {
  tableBody: document.getElementById("productTableBody"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  refreshBtn: document.getElementById("refreshBtn"),
  addProductBtn: document.getElementById("addProductBtn"),
  statCount: document.getElementById("statCount"),
  statUnits: document.getElementById("statUnits"),
  statValue: document.getElementById("statValue"),
  statLowStock: document.getElementById("statLowStock"),
  productDialog: document.getElementById("productDialog"),
  productForm: document.getElementById("productForm"),
  dialogTitle: document.getElementById("dialogTitle"),
  formErrorBanner: document.getElementById("formErrorBanner"),
  nameInput: document.getElementById("nameInput"),
  categoryInput: document.getElementById("categoryInput"),
  priceInput: document.getElementById("priceInput"),
  stockInput: document.getElementById("stockInput"),
  descriptionInput: document.getElementById("descriptionInput"),
  closeDialogBtn: document.getElementById("closeDialogBtn"),
  cancelDialogBtn: document.getElementById("cancelDialogBtn"),
  deleteDialog: document.getElementById("deleteDialog"),
  deleteMessage: document.getElementById("deleteMessage"),
  closeDeleteBtn: document.getElementById("closeDeleteBtn"),
  cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
  toast: document.getElementById("toast"),
};

let editingId = null;
let deletingId = null;
let toastTimer = null;

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elements.toast.hidden = true;
  }, 3000);
}

function updateStats(products) {
  const totalUnits = products.reduce((sum, item) => sum + item.stockQuantity, 0);
  const totalValue = products.reduce((sum, item) => sum + item.price * item.stockQuantity, 0);
  const lowStock = products.filter((item) => item.stockQuantity < 20).length;

  elements.statCount.textContent = String(products.length);
  elements.statUnits.textContent = totalUnits.toLocaleString();
  elements.statValue.textContent = formatCurrency(totalValue);
  elements.statLowStock.textContent = String(lowStock);
}

function renderProducts(products) {
  elements.tableBody.replaceChildren();

  if (products.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "empty-state";
    cell.textContent = "No products match your current filter.";
    row.appendChild(cell);
    elements.tableBody.appendChild(row);
    return;
  }

  for (const product of products) {
    const row = document.createElement("tr");

    const idCell = document.createElement("td");
    idCell.textContent = `#${product.id}`;

    const infoCell = document.createElement("td");
    const title = document.createElement("div");
    title.className = "product-name";
    title.textContent = product.name;
    infoCell.appendChild(title);

    if (product.description) {
      const desc = document.createElement("div");
      desc.className = "product-desc";
      desc.textContent = product.description;
      infoCell.appendChild(desc);
    }

    const categoryCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = product.category || "General";
    categoryCell.appendChild(badge);

    const priceCell = document.createElement("td");
    priceCell.className = "num";
    priceCell.textContent = formatCurrency(product.price);

    const stockCell = document.createElement("td");
    stockCell.className = "num";
    const stockPill = document.createElement("span");
    stockPill.className = `stock-pill ${product.stockQuantity < 20 ? "stock-low" : "stock-ok"}`;
    stockPill.textContent = String(product.stockQuantity);
    stockCell.appendChild(stockPill);

    const actionsCell = document.createElement("td");
    actionsCell.className = "actions-col";
    const actionGroup = document.createElement("div");
    actionGroup.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-ghost btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditModal(product));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger btn-sm";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => openDeleteModal(product));

    actionGroup.append(editBtn, deleteBtn);
    actionsCell.appendChild(actionGroup);

    row.append(idCell, infoCell, categoryCell, priceCell, stockCell, actionsCell);
    elements.tableBody.appendChild(row);
  }
}

async function loadProducts() {
  const params = new URLSearchParams();
  const search = elements.searchInput.value.trim();
  const category = elements.categoryFilter.value;

  if (search) params.set("search", search);
  if (category && category !== "All") params.set("category", category);

  const query = params.toString();
  const url = query ? `${API_BASE}?${query}` : API_BASE;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to load products.");
    const products = await response.json();
    renderProducts(products);
    updateStats(products);
  } catch (error) {
    elements.tableBody.replaceChildren();
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "empty-state";
    cell.textContent = error.message || "Unable to reach the API.";
    row.appendChild(cell);
    elements.tableBody.appendChild(row);
  }
}

function resetFormErrors() {
  elements.formErrorBanner.hidden = true;
  elements.formErrorBanner.textContent = "";
}

function openCreateModal() {
  editingId = null;
  elements.dialogTitle.textContent = "Add Product";
  elements.productForm.reset();
  resetFormErrors();
  elements.productDialog.showModal();
  elements.nameInput.focus();
}

function openEditModal(product) {
  editingId = product.id;
  elements.dialogTitle.textContent = `Edit Product #${product.id}`;
  elements.nameInput.value = product.name;
  elements.categoryInput.value = product.category || "General";
  elements.priceInput.value = product.price;
  elements.stockInput.value = product.stockQuantity;
  elements.descriptionInput.value = product.description || "";
  resetFormErrors();
  elements.productDialog.showModal();
  elements.nameInput.focus();
}

function openDeleteModal(product) {
  deletingId = product.id;
  elements.deleteMessage.textContent = `Delete "${product.name}" (#${product.id})? This action cannot be undone.`;
  elements.deleteDialog.showModal();
}

async function handleFormSubmit(event) {
  event.preventDefault();
  resetFormErrors();

  const payload = {
    name: elements.nameInput.value.trim(),
    category: elements.categoryInput.value.trim() || "General",
    price: Number(elements.priceInput.value),
    stockQuantity: Number(elements.stockInput.value),
    description: elements.descriptionInput.value.trim() || null,
  };

  const isEdit = editingId !== null;
  const url = isEdit ? `${API_BASE}/${editingId}` : API_BASE;
  const method = isEdit ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const problem = await response.json().catch(() => null);
      const messages = problem?.errors
        ? Object.values(problem.errors).flat().join(" ")
        : problem?.detail || "Please check your input and try again.";
      elements.formErrorBanner.textContent = messages;
      elements.formErrorBanner.hidden = false;
      return;
    }

    elements.productDialog.close();
    showToast(isEdit ? "Product updated." : "Product created.");
    await loadProducts();
  } catch {
    elements.formErrorBanner.textContent = "Network error while saving product.";
    elements.formErrorBanner.hidden = false;
  }
}

async function handleDeleteConfirm() {
  if (deletingId === null) return;

  try {
    const response = await fetch(`${API_BASE}/${deletingId}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Failed to delete product.");
    elements.deleteDialog.close();
    showToast("Product deleted.");
    await loadProducts();
  } catch (error) {
    showToast(error.message || "Delete failed.");
  } finally {
    deletingId = null;
  }
}

elements.addProductBtn.addEventListener("click", openCreateModal);
elements.refreshBtn.addEventListener("click", loadProducts);
elements.searchInput.addEventListener("input", loadProducts);
elements.categoryFilter.addEventListener("change", loadProducts);
elements.productForm.addEventListener("submit", handleFormSubmit);
elements.closeDialogBtn.addEventListener("click", () => elements.productDialog.close());
elements.cancelDialogBtn.addEventListener("click", () => elements.productDialog.close());
elements.closeDeleteBtn.addEventListener("click", () => elements.deleteDialog.close());
elements.cancelDeleteBtn.addEventListener("click", () => elements.deleteDialog.close());
elements.confirmDeleteBtn.addEventListener("click", handleDeleteConfirm);

loadProducts();
