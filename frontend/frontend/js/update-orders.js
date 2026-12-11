
const API = "https://shop-sleep-1.onrender.com/api/orders";

const grid = document.getElementById("orders");
const message = document.getElementById("message");

const statuses = ["Pending", "Shipped", "Delivered", "Cancelled"];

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

    if (!orders.length) {
      grid.textContent = "No orders yet.";
      return;
    }

    grid.innerHTML = orders.map(order => {
      const options = statuses.map(status =>
        `<option value="${status}" ${status === order.status ? "selected" : ""}>
          ${status}
        </option>`
      ).join("");

      const itemNames = order.items.map(item =>
        `${escapeHTML(item.product?.name || "Product")} × ${item.quantity}`
      ).join(", ");

      return `
        <article class="card" data-id="${order._id}">
          <h3>${escapeHTML(order.customerName)}</h3>

          <p><strong>Items:</strong> ${itemNames}</p>

          <p>
            <strong>Total:</strong>
            ₹${Number(order.totalAmount).toLocaleString("en-IN")}
          </p>

          <label>Customer name</label>
          <input
            class="name"
            value="${escapeHTML(order.customerName)}"
            required
          >

          <label>Phone</label>
          <input
            class="phone"
            type="tel"
            inputmode="numeric"
            maxlength="10"
            value="${escapeHTML(order.phone || "")}"
            pattern="[0-9]{10}"
            required
          >

          <label>Status</label>
          <select class="status">
            ${options}
          </select>

          <button type="button">Save changes</button>
        </article>
      `;
    }).join("");

  } catch (error) {
    grid.textContent = "";
    showMessage(error.message, "error");
  }
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

grid.addEventListener("click", async event => {
  if (event.target.tagName !== "BUTTON") return;

  const card = event.target.closest(".card");
  const button = event.target;

  const customerName = card.querySelector(".name").value.trim();
  const phone = card.querySelector(".phone").value.trim();
  const status = card.querySelector(".status").value;

  if (!customerName) {
    showMessage("Customer name is required.", "error");
    return;
  }

  if (!/^[0-9]{10}$/.test(phone)) {
    showMessage("Please enter a valid 10-digit phone number.", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "Updating...";

  try {
    const response = await fetch(`${API}/${card.dataset.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customerName,
        phone,
        status
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Update failed");
    }

    showMessage(
      `Order for ${data.order.customerName} updated successfully!`,
      "success"
    );

    await loadOrders();

  } catch (error) {
    showMessage(error.message, "error");
    button.disabled = false;
    button.textContent = "Save changes";
  }
});

loadOrders();
