
const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} = require("../controllers/orderController");

// Public route: customers can place orders
router.post("/", createOrder);

// Admin-only routes
router.get("/", adminAuth, getAllOrders);
router.get("/:id", adminAuth, getOrderById);
router.put("/:id", adminAuth, updateOrder);
router.delete("/:id", adminAuth, deleteOrder);

module.exports = router;
