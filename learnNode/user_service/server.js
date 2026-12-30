const express = require("express");
const axios = require("axios");

require("dotenv").config();

const app = express();

app.use(express.json());

// Get user and products
app.get("/users", async (req, res) => {

    try {

        const user = {
            id: 1,
            name: "Revathi"
        };

        // Call Product Service
        const productResponse = await axios.get(
            "http://localhost:5002/products"
        );

        res.json({
            user: user,
            products: productResponse.data
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch products",
            error: error.message
        });

    }

});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`User Service running on port ${PORT}`);
});