
const form = document.getElementById("orderForm");
const itemsContainer = document.getElementById("items");
const addItemBtn = document.getElementById("addItem");
const saveOrderBtn = document.getElementById("saveOrder");
const messageBox = document.getElementById("message");
const totalAmount = document.getElementById("totalAmount");

let products = [];

function showMessage(message, type) {
  messageBox.textContent = message;
  messageBox.className = "message " + type;
}

async function loadProducts() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not load products");
    }

    products = data.products;

    if (products.length === 0) {
      showMessage("No products available. Add products first.", "error");
      addItemBtn.disabled = true;
      saveOrderBtn.disabled = true;
      return;
    }

    addItemRow();
  } catch (error) {
    showMessage("Error loading products: " + error.message, "error");
    addItemBtn.disabled = true;
    saveOrderBtn.disabled = true;
  }
}

function addItemRow() {
  const row = document.createElement("div");
  row.className = "item-row";

  const productField = document.createElement("div");

  const productLabel = document.createElement("label");
  productLabel.textContent = "Select Product";

  const productSelect = document.createElement("select");
  productSelect.className = "productSelect";
  productSelect.required = true;

  productSelect.innerHTML = '<option value="">Choose a product</option>';

  products.forEach(product => {
    const option = document.createElement("option");
    option.value = product._id;
    option.textContent = `${product.name} - ₹${product.price}`;
    productSelect.appendChild(option);
  });

  productField.appendChild(productLabel);
  productField.appendChild(productSelect);

  const quantityField = document.createElement("div");

  const quantityLabel = document.createElement("label");
  quantityLabel.textContent = "Quantity";

  const quantityInput = document.createElement("input");
  quantityInput.type = "number";
  quantityInput.className = "quantityInput";
  quantityInput.min = "1";
  quantityInput.value = "1";
  quantityInput.required = true;

  quantityField.appendChild(quantityLabel);
  quantityField.appendChild(quantityInput);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove";
  removeBtn.textContent = "Remove";

  removeBtn.addEventListener("click", () => {
    row.remove();
    calculateTotal();
  });

  productSelect.addEventListener("change", calculateTotal);
  quantityInput.addEventListener("input", calculateTotal);

  row.appendChild(productField);
  row.appendChild(quantityField);
  row.appendChild(removeBtn);

  itemsContainer.appendChild(row);
  calculateTotal();
}

function calculateTotal() {
  let total = 0;

  const rows = document.querySelectorAll(".item-row");

  rows.forEach(row => {
    const productId = row.querySelector(".productSelect").value;
    const quantity = Number(row.querySelector(".quantityInput").value);

    const product = products.find(p => p._id === productId);

    if (product && quantity > 0) {
      total += product.price * quantity;
    }
  });

  totalAmount.textContent = total.toFixed(2);
}

addItemBtn.addEventListener("click", addItemRow);

form.addEventListener("submit", async event => {
  event.preventDefault();

  const customerName = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (!/^[0-9]{10}$/.test(phone)) {
    showMessage("Please enter a valid 10-digit phone number.", "error");
    return;
  }

  const rows = document.querySelectorAll(".item-row");

  if (rows.length === 0) {
    showMessage("Please add at least one product.", "error");
    return;
  }

  const items = [];

  for (const row of rows) {
    const productId = row.querySelector(".productSelect").value;
    const quantity = Number(row.querySelector(".quantityInput").value);

    const product = products.find(p => p._id === productId);

    if (!product) {
      showMessage("Please select a valid product for every item.", "error");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      showMessage("Quantity must be at least 1.", "error");
      return;
    }

    items.push({
      product: product._id,
      quantity: quantity,
      price: product.price
    });
  }

  const order = {
    customerName,
    phone,
    items
  };

  saveOrderBtn.disabled = true;
  saveOrderBtn.textContent = "Saving...";

  try {
    const response = await fetch("https://shop-sleep-1.onrender.com/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(order)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save order");
    }

    showMessage(
      `Order saved successfully! Order ID: ${data.order._id}`,
      "success"
    );

    form.reset();
    itemsContainer.innerHTML = "";
    addItemRow();

  } catch (error) {
    showMessage("Error: " + error.message, "error");
  } finally {
    saveOrderBtn.disabled = false;
    saveOrderBtn.textContent = "Save Order";
  }
});

loadProducts();
