
const express = require("express");
const mongoose = require("mongoose");
const Product = require("./models/product");
require("dotenv").config();

const app = express();
app.use(express.json());

// Get all products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            message: "Products fetched successfully",
            data: products
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get single product
app.get("/products/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product fetched successfully",
            data: product
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Create product
app.post("/products", async (req, res) => {
    try {
        const { name, price, stock } = req.body;

        if (!name || price === undefined || stock === undefined ||
            Number(price) < 0 || Number(stock) < 0) {
            return res.status(400).json({
                message: "Invalid product details"
            });
        }

        const newProduct = await Product.create({
            name,
            price,
            stock
        });

        res.status(201).json({
            message: "Product created successfully",
            product: newProduct
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Update product stock
app.put("/products/:id/stock", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Invalid quantity"
            });
        }

        // Atomic stock update
        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                stock: { $gte: quantity }
            },
            {
                $inc: { stock: -quantity }
            },
            {
                new: true
            }
        );

        if (!product) {
            const existingProduct = await Product.findById(req.params.id);

            if (!existingProduct) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        res.json({
            message: "Stock updated successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5002;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Product MongoDB Connected");

        app.listen(PORT, () => {
            console.log(`Product Service running on ${PORT}`);
        });
    })
    .catch(error => console.log(error.message));
