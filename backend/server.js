const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const { isCloudinaryConfigured } = require("./config/cloudinary");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// CORS (allows all origins unless CLIENT_URL is configured)
const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean)
    : [];

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.length === 0) {
                return callback(null, true);
            }
            const normalizedOrigin = origin.replace(/\/+$/, "");
            if (
                allowedOrigins.includes(normalizedOrigin) ||
                allowedOrigins.includes("*")
            ) {
                return callback(null, true);
            }
            return callback(new Error(`CORS blocked for origin: ${origin}`));
        },
        credentials: true
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets (bundled seeded product images + local dev uploads fallback)
app.use("/static", express.static(path.join(__dirname, "static")));
if (!process.env.VERCEL) {
    app.use("/uploads", express.static(path.join(__dirname, "uploads")));
}

// Health / root routes (do not block on DB cold start)
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Flipkart Clone API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "ok",
        storage: isCloudinaryConfigured() ? "cloudinary" : "unconfigured",
        mongoConfigured: Boolean(process.env.MONGO_URI)
    });
});

// Ensure MongoDB connection before handling API routes
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection middleware error:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
});

// Global error handler (including Multer upload errors)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    const statusCode = err.statusCode || err.status || 500;
    console.error("Unhandled error:", err.message);
    return res.status(statusCode).json({
        success: false,
        message: err.message || "Server error"
    });
});

const PORT = process.env.PORT || 5000;

// Start HTTP server only when executed directly (local dev / Render)
if (require.main === module) {
    connectDB().catch((error) => {
        console.error("Initial MongoDB connection error:", error.message);
    });

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
