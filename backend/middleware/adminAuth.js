
const adminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return res.status(401).json({ message: "Admin authentication required" });
  }

  const credentials = Buffer.from(
    authHeader.split(" ")[1],
    "base64"
  ).toString("utf8");

  const separator = credentials.indexOf(":");
  const username = credentials.substring(0, separator);
  const password = credentials.substring(separator + 1);

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  next();
};

module.exports = adminAuth;
