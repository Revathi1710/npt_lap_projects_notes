const express = require('express');
const dotenv = require('dotenv');

const connectDB = require('./db/connectdb');

dotenv.config();

const app = express();

app.use(express.json());

const port = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.log("Server Error:", error.message);
    }
};

startServer();

module.exports = app;