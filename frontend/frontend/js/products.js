const tableBody = document.getElementById("productTableBody");
const messageBox = document.getElementById("message");
const countSpan = document.getElementById("count");
const params = new URLSearchParams(window.location.search);
const selectedCategory = params.get("category");

if (selectedCategory) {
  categoryFilter.value = selectedCategory;
}

// Make text safe to put inside HTML (stops <script> tags typed into a product name)
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}
async function loadProducts() {
  try {
    // 1. GET request (default method, so no options needed)
    const response = await fetch(API_URL);
    const products = await response.json();
    if (!response.ok) throw new Error(products.message || "Failed to load");
    countSpan.textContent = `(${products.length})`;
    // 2. Empty database
    if (products.length === 0) {
      tableBody.innerHTML = (
        <tr>
          <td colspan="6">
            No products yet. <a href="add-product.html">Add one</a>
          </td>
        </tr>
      );
      return;
    }
    // 3. Turn each product object into a table row
    tableBody.innerHTML = products
      .map(
        (p, index) => `
<tr>
<td>${index + 1}</td>
<td><b>${escapeHTML(p.name)}</b><br><small>${escapeHTML(p.description)}</small>
</td>
<td>${escapeHTML(p.category)}</td>
<td>${p.price.toLocaleString("en-IN")}</td>
<td>${p.quantity}</td>
<td>${new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
</tr>
`,
      )
      .join("");
  } catch (err) {
    tableBody.innerHTML = "";
    messageBox.textContent = "❌ Could not load products: " + err.message;
    messageBox.className = "message error";
  }
}
loadProducts();
