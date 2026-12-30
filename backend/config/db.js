const mongoose = require("mongoose");
const dns = require("dns");

// Apply custom DNS only when explicitly requested or in local dev
// (serverless/container platforms like Vercel and Render manage DNS internally)
if (
    process.env.USE_CUSTOM_DNS === "true" ||
    (!process.env.VERCEL && !process.env.RENDER && process.env.NODE_ENV !== "production")
) {
    dns.setDefaultResultOrder("ipv4first");
    try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch (e) {
        console.warn("Could not set custom DNS servers:", e.message);
    }
}

// Cache connection promise in global scope for serverless environments
let cachedConnection = global.mongooseCached;
if (!cachedConnection) {
    cachedConnection = global.mongooseCached = { conn: null, promise: null };
}

// Function to connect MongoDB
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (cachedConnection.conn) {
        return cachedConnection.conn;
    }

    if (!cachedConnection.promise) {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI environment variable is missing!");
        }

        const opts = {
            bufferCommands: false, // Fail fast in serverless instead of hanging
            serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of default 30s
        };

        console.log("Connecting to MongoDB...");
        cachedConnection.promise = mongoose
            .connect(process.env.MONGO_URI, opts)
            .then((m) => {
                console.log("MongoDB connected successfully");
                return m;
            })
            .catch((error) => {
                console.error("MongoDB connection failed:", error.message);
                cachedConnection.promise = null; // Clear promise so retry can happen
                throw error;
            });
    }

    try {
        cachedConnection.conn = await cachedConnection.promise;
    } catch (err) {
        cachedConnection.conn = null;
        throw err;
    }

    return cachedConnection.conn;
};

module.exports = connectDB;
