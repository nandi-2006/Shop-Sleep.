// Shared by all pages
const API_URL = 'https://shop-sleep-1.onrender.com/api/products';
const CATEGORIES = ['Electronics', 'Clothing', 'Groceries', 'Books', 'Other'];

// Make text safe to put inside HTML
function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

// Show a green or red message in <div id="message">
function showMessage(text, type) {
  const box = document.getElementById('message');
  box.textContent = text;
  box.className = 'message ' + type;   // 'success' or 'error'
}

// 55000 -> "₹55,000"
function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}