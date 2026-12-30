
const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const Order = require("./models/order");

require("dotenv").config();

const app = express();
app.use(express.json());

// Create Order
app.post("/orders", async (req, res) => {
    try {
        const { userId, productId, quantity } = req.body;

        // Validate input
        if (
            !userId ||
            !mongoose.isValidObjectId(productId) ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                message: "Invalid order details"
            });
        }

        // Get product details
        const productResponse = await axios.get(
            `${process.env.PRODUCT_SERVICE_URL}/products/${productId}`,
            { timeout: 5000 }
        );

        const product = productResponse.data.data;

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Check stock
        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        // Update stock in Product Service
        await axios.put(
            `${process.env.PRODUCT_SERVICE_URL}/products/${productId}/stock`,
            { quantity },
            { timeout: 5000 }
        );

        // Calculate total
        const totalAmount = product.price * quantity;

        // Create order
        const newOrder = await Order.create({
            userId,
            productId,
            productName: product.name,
            quantity,
            totalAmount,
            status: "Pending"
        });

        return res.status(201).json({
            message: "Order created successfully",
            order: newOrder
        });

    } catch (error) {

        console.error("Order Error:", error.message);

        if (error.response) {
            return res.status(error.response.status).json({
                message: error.response.data.message || "Product Service error"
            });
        }

        return res.status(500).json({
            message: "Unable to create order",
            error: error.message
        });
    }
});

// Get all orders
app.get("/orders", async (req, res) => {
    try {
        const orders = await Order.find();

        res.status(200).json({
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5003;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Order MongoDB Connected");

        app.listen(PORT, () => {
            console.log(`Order Service running on ${PORT}`);
        });
    })
    .catch(error => {
        console.log("MongoDB Connection Error:", error.message);
    });
