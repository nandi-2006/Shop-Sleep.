const authorization = getAdminAuthorization();

if (!authorization) {
  showMessage("Admin authentication cancelled.", "error");
  return;
}

const response = await fetch(API_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": authorization
  },
  body: JSON.stringify(product),
});