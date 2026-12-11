
const API_URL = "http://localhost:5000/api/products";

function getAdminAuthorization() {
  const username = prompt("Enter admin username:");
  if (username === null) return null;

  const password = prompt("Enter admin password:");
  if (password === null) return null;

  return "Basic " + btoa(`${username}:${password}`);
}
