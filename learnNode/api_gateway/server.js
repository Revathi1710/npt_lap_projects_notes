
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

// User Service
app.use(
    "/users",
    createProxyMiddleware({
        target: "http://localhost:5001",
        changeOrigin: true
    })
);

// Product Service
app.use(
    "/products",
    createProxyMiddleware({
        target: "http://localhost:5002",
        changeOrigin: true
    })
);

// Order Service
app.use(
    "/orders",
    createProxyMiddleware({
        target: "http://localhost:5003",
        changeOrigin: true
    })
);

app.listen(5000, () => {
    console.log("API Gateway running on port 5000");
});
