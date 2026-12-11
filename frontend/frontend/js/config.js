
const API_URL = "https://shop-sleep-1.onrender.com/api/products";

function getAdminAuthorization() {
  const username = prompt("Enter admin username:");
  if (username === null) return null;

  const password = prompt("Enter admin password:");
  if (password === null) return null;

  return "Basic " + btoa(`${username}:${password}`);
}
