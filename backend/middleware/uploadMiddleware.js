const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
    isCloudinaryConfigured,
    uploadBufferToCloudinary
} = require("../config/cloudinary");

// ========================================
// MEMORY STORAGE
// Buffers files in memory so they can be
// streamed directly to Cloudinary (or
// saved locally only in local dev).
// ========================================

const storage = multer.memoryStorage();

// ========================================
// FILE FILTER
// ========================================

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        const error = new Error(
            "Only JPG, JPEG, PNG and WEBP images are allowed"
        );
        error.statusCode = 400;
        cb(error, false);
    }
};

// ========================================
// MULTER INSTANCE
// ========================================

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// ========================================
// PERSIST UPLOADED FILES
// Uses Cloudinary when configured.
// Refuses ephemeral local disk writes in
// serverless environments (Vercel).
// ========================================

const localUploadDirectory = path.join(__dirname, "../uploads/products");

const buildUniqueFilename = (originalName) => {
    const ext = path.extname(originalName || ".jpg").toLowerCase();
    return `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
};

const persistUploadedFile = async (file) => {
    if (!file || !file.buffer) {
        throw new Error("Invalid uploaded file");
    }

    if (isCloudinaryConfigured()) {
        const result = await uploadBufferToCloudinary(file.buffer, {
            folder: "flipkart-clone/products"
        });
        return result.url;
    }

    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
        const error = new Error(
            "Image upload storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL)."
        );
        error.statusCode = 500;
        throw error;
    }

    // Local development fallback only
    if (!fs.existsSync(localUploadDirectory)) {
        fs.mkdirSync(localUploadDirectory, { recursive: true });
    }

    const filename = buildUniqueFilename(file.originalname);
    const fullPath = path.join(localUploadDirectory, filename);
    await fs.promises.writeFile(fullPath, file.buffer);

    return `/uploads/products/${filename}`;
};

const uploadProductImages = async (files = []) => {
    if (!files || files.length === 0) {
        return [];
    }

    return Promise.all(files.map((file) => persistUploadedFile(file)));
};

upload.uploadProductImages = uploadProductImages;

module.exports = upload;
