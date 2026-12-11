console.log("orderRoutes.js is loaded");

const express = require("express");
const router = express.Router();

router.get("/test", (req, res) => {
  res.send("Order routes are working");
});

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} = require("../controllers/orderController");

// Create order
router.post("/", createOrder);

// Get all orders
router.get("/", getAllOrders);

// Get order by ID
router.get("/:id", getOrderById);

// Update order
router.put("/:id", updateOrder);

// Delete order
router.delete("/:id", deleteOrder);

module.exports = router;
