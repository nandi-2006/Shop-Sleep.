require("dotenv").config();
const mongoose = require("mongoose");

const Product = require("./models/product");
const Order = require("./models/orders");

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    // 1. Create a valid product
    const laptop = await Product.create({
      name: "Dell Inspiron 15",
      description: "8GB RAM, 512GB SSD",
      price: 55000,
      category: "Electronics",
      quantity: 10,
    });

    console.log("Product Saved:", laptop);

    // 2. Create an invalid product
    try {
      await Product.create({
        price: -100,
      });
    } catch (err) {
      console.log("Validation failed as expected:", err.message);
    }

    // 3. Create an order
    // 3. Create orders
    const orders = await Order.insertMany([
      {
        customerName: "Anjali Reddy",
        phone: "9988776655",
        items: [
          {
            product: laptop._id,
            quantity: 1,
            price: 55000,
          },
          {
            product: laptop._id,
            quantity: 2,
            price: 1299,
          },
        ],
        totalAmount: 57598,
        status: "Shipped",
      },
      {
        customerName: "Ravi Kumar",
        phone: "9876543210",
        items: [
          {
            product: laptop._id,
            quantity: 1,
            price: 55000,
          },
          {
            product: laptop._id,
            quantity: 3,
            price: 1299,
          },
        ],
        totalAmount: 58897,
        status: "Processing",
      },
    ]);

    console.log("Orders Saved:", orders);
  } catch (err) {
    console.log("Error:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

run();
