
const API = "https://shop-sleep-1.onrender.com/api/orders";

const grid = document.getElementById("orders");
const message = document.getElementById("message");

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

async function loadOrders() {
  try {
    const response = await fetch(API);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not load orders");
    }

    const orders = data.orders;

    document.getElementById("count").textContent = `(${orders.length})`;

    grid.innerHTML = orders.length
      ? orders.map(order => {
          const items = order.items.map(item =>
            `${escapeHTML(item.product?.name || "Product")} × ${item.quantity}`
          ).join(", ");

          return `
            <article class="card" data-id="${order._id}"
              data-name="${escapeHTML(order.customerName)}">

              <h3>${escapeHTML(order.customerName)}</h3>

              <p><strong>Phone:</strong> ${escapeHTML(order.phone)}</p>

              <p><strong>Items:</strong> ${items}</p>

              <p><strong>Status:</strong> ${escapeHTML(order.status)}</p>

              <p>
                <strong>Total:</strong>
                ₹${Number(order.totalAmount).toLocaleString("en-IN")}
              </p>

              <button type="button">Delete Order</button>
            </article>
          `;
        }).join("")
      : "<p>No orders yet.</p>";

  } catch (error) {
    grid.textContent = "";
    showMessage(error.message, "error");
  }
}

grid.addEventListener("click", async event => {
  if (event.target.tagName !== "BUTTON") return;

  const card = event.target.closest(".card");

  if (!confirm(`Delete the order for "${card.dataset.name}"?`)) {
    return;
  }

  const button = event.target;
  button.disabled = true;
  button.textContent = "Deleting...";

  try {
    const response = await fetch(`${API}/${card.dataset.id}`, {
      method: "DELETE"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Delete failed");
    }

    showMessage("Order deleted successfully!", "success");

    await loadOrders();

  } catch (error) {
    showMessage(error.message, "error");
    button.disabled = false;
    button.textContent = "Delete Order";
  }
});

loadOrders();
