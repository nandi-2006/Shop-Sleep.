
const form = document.getElementById("productForm");
const messageBox = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = "message " + type;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const product = {
    name: document.getElementById("name").value.trim(),
    description: document.getElementById("description").value.trim(),
    price: Number(document.getElementById("price").value),
    category: document.getElementById("category").value,
    quantity: Number(document.getElementById("quantity").value),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(product),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add product");
    }

    showMessage(
      `Product "${data.product.name}" saved successfully!`,
      "success"
    );

    form.reset();

  } catch (err) {
    showMessage("Error: " + err.message, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Save Product";
  }
});
