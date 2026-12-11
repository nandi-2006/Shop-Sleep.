
const Order = require("../models/orders");
const Product = require("../models/product");

// Get total quantity for each product in an order
function getProductQuantities(items) {
  const quantities = new Map();

  for (const item of items) {
    const productId = item.product.toString();
    const quantity = Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Product quantity must be at least 1");
    }

    quantities.set(
      productId,
      (quantities.get(productId) || 0) + quantity
    );
  }

  return quantities;
}

// Calculate stock changes between old and new orders
function calculateStockChanges(oldOrder, newOrder) {
  const oldQuantities = getProductQuantities(oldOrder.items);
  const newQuantities = getProductQuantities(newOrder.items);

  const changes = new Map();

  const oldActive = oldOrder.status !== "Cancelled";
  const newActive = newOrder.status !== "Cancelled";

  for (const [id, quantity] of oldQuantities) {
    changes.set(id, oldActive ? quantity : 0);
  }

  for (const [id, quantity] of newQuantities) {
    const current = changes.get(id) || 0;
    changes.set(id, current - (newActive ? quantity : 0));
  }

  return Array.from(changes, ([productId, change]) => ({
    productId,
    change
  })).filter(item => item.change !== 0);
}

// Reverse stock changes if a later operation fails
async function rollbackStockChanges(appliedChanges) {
  for (const item of [...appliedChanges].reverse()) {
    await Product.updateOne(
      { _id: item.productId },
      { $inc: { quantity: -item.change } }
    );
  }
}

// Apply stock changes safely
async function applyStockChanges(changes) {
  const appliedChanges = [];

  try {
    // Restore stock first, then deduct stock
    changes.sort((a, b) => b.change - a.change);

    for (const item of changes) {
      let product;

      if (item.change > 0) {
        product = await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { quantity: item.change } },
          { new: true }
        );
      } else {
        product = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            quantity: { $gte: Math.abs(item.change) }
          },
          { $inc: { quantity: item.change } },
          { new: true }
        );
      }

      if (!product) {
        throw new Error(
          `Product ${item.productId} does not exist or has insufficient stock`
        );
      }

      appliedChanges.push(item);
    }

    return appliedChanges;
  } catch (error) {
    await rollbackStockChanges(appliedChanges);
    throw error;
  }
}

// 1. Create a new order
const createOrder = async (req, res) => {
  let appliedChanges = [];

  try {
    const order = new Order(req.body);

    if (order.status !== "Cancelled") {
      const quantities = getProductQuantities(order.items);

      const changes = Array.from(quantities, ([productId, quantity]) => ({
        productId,
        change: -quantity
      }));

      appliedChanges = await applyStockChanges(changes);
    }

    await order.save();

    res.status(201).json({
      message: "Order created successfully",
      order
    });
  } catch (err) {
    if (appliedChanges.length) {
      await rollbackStockChanges(appliedChanges);
    }

    res.status(400).json({
      message: err.message
    });
  }
};

// 2. Get all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("items.product");

    res.status(200).json({
      count: orders.length,
      orders
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};

// 3. Get order by ID
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json(order);
  } catch (err) {
    res.status(400).json({
      message: "Invalid order ID"
    });
  }
};

// 4. Update an order
const updateOrder = async (req, res) => {
  let appliedChanges = [];

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const oldOrder = {
      items: order.items.map(item => ({
        product: item.product,
        quantity: item.quantity
      })),
      status: order.status
    };

    // Only update permitted fields
    if (req.body.customerName !== undefined) {
      order.customerName = req.body.customerName;
    }

    if (req.body.phone !== undefined) {
      order.phone = req.body.phone;
    }

    if (req.body.items !== undefined) {
      order.items = req.body.items;
    }

    if (req.body.status !== undefined) {
      order.status = req.body.status;
    }

    const newOrder = {
      items: order.items,
      status: order.status
    };

    const changes = calculateStockChanges(oldOrder, newOrder);

    appliedChanges = await applyStockChanges(changes);

    await order.save();

    res.status(200).json({
      message: "Order updated successfully",
      order
    });
  } catch (err) {
    if (appliedChanges.length) {
      await rollbackStockChanges(appliedChanges);
    }

    res.status(400).json({
      message: err.message
    });
  }
};

// 5. Delete an order
const deleteOrder = async (req, res) => {
  let appliedChanges = [];

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    // Restore stock only if the order was not cancelled
    if (order.status !== "Cancelled") {
      const quantities = getProductQuantities(order.items);

      const changes = Array.from(quantities, ([productId, quantity]) => ({
        productId,
        change: quantity
      }));

      appliedChanges = await applyStockChanges(changes);
    }

    await Order.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Order deleted successfully",
      order
    });
  } catch (err) {
    if (appliedChanges.length) {
      await rollbackStockChanges(appliedChanges);
    }

    res.status(400).json({
      message: err.message
    });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder
};
