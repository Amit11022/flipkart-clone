const cloudinary = require("cloudinary").v2;

let isConfigured = false;

const isCloudinaryConfigured = () => {
    if (process.env.CLOUDINARY_URL) {
        return true;
    }

    return Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );
};

const configureCloudinary = () => {
    if (isConfigured) {
        return cloudinary;
    }

    if (process.env.CLOUDINARY_URL) {
        cloudinary.config({ secure: true });
        isConfigured = true;
        return cloudinary;
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true
    });

    isConfigured = true;
    return cloudinary;
};

const uploadBufferToCloudinary = (buffer, options = {}) => {
    const client = configureCloudinary();

    return new Promise((resolve, reject) => {
        const uploadStream = client.uploader.upload_stream(
            {
                folder: options.folder || "flipkart-clone/products",
                resource_type: "image",
                ...options
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                return resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        uploadStream.end(buffer);
    });
};

const extractPublicIdFromUrl = (imageUrl) => {
    if (typeof imageUrl !== "string" || !imageUrl.includes("res.cloudinary.com")) {
        return null;
    }

    const match = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
    return match ? match[1] : null;
};

const deleteFromCloudinaryByUrl = async (imageUrl) => {
    if (!isCloudinaryConfigured()) {
        return;
    }

    const publicId = extractPublicIdFromUrl(imageUrl);
    if (!publicId) {
        return;
    }

    try {
        const client = configureCloudinary();
        await client.uploader.destroy(publicId, { resource_type: "image" });
    } catch (error) {
        console.warn("Failed to delete Cloudinary image:", publicId, error.message);
    }
};

module.exports = {
    cloudinary,
    isCloudinaryConfigured,
    uploadBufferToCloudinary,
    deleteFromCloudinaryByUrl
};
