require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const supportRoutes = require("./routes/supportRoutes");

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json({ limit: "15mb" }));

// Serve the frontend folder directly
app.use(express.static(path.join(__dirname, "../frontend")));

// Ensure MongoDB connection is ready for API routes (serverless-safe)
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        res.status(500).json({ message: "Database connection failed: " + err.message });
    }
});

// Connect routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/support", supportRoutes);

app.get("/health", async (req, res) => {
    try {
        await connectDB();
        res.json({
            status: "OK",
            message: "ARPIARES backend is running",
            database: "Connected"
        });
    } catch (err) {
        res.status(500).json({
            status: "ERROR",
            message: err.message,
            database: "Disconnected"
        });
    }
});

if (require.main === module) {
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing in .env file");
        process.exit(1);
    }
    connectDB().then(() => {
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server is running on port ${PORT}`);
        });
    });
}

module.exports = app;
