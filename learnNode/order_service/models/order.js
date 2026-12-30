
const mongoose = require("mongoose");


// Order Schema
const orderSchema = new mongoose.Schema({
    userId: {
        type: Number,
        required: true
    },
    productId: {
        type: String,
        required: true
    },
    productName: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: "Pending"
    }
}, { timestamps: true });

// Order Model
 module.exports = mongoose.model("Order", orderSchema);

