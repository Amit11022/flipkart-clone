import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function AddProduct() {
    const navigate = useNavigate();

    // ========================================
    // FORM STATE
    // ========================================
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        discountPrice: "",
        category: "Mobiles", // default category
        brand: "",
        stock: ""
    });

    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);

    // ========================================
    // UI STATE
    // ========================================
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ========================================
    // CATEGORIES LIST (matches backend/seed.js)
    // ========================================
    const categories = [
        "Mobiles",
        "Electronics",
        "Fashion",
        "Home & Kitchen",
        "Beauty & Grooming",
        "Sports & Fitness"
    ];

    // ========================================
    // HANDLE TEXT CHANGE
    // ========================================
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // ========================================
    // HANDLE IMAGE SELECTION
    // ========================================
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        
        // Total images cannot exceed 5
        if (images.length + files.length > 5) {
            setError("You can upload a maximum of 5 images.");
            return;
        }

        setError("");

        // Create file preview URLs and update state
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviews([...previews, ...newPreviews]);
        setImages([...images, ...files]);
    };

    // ========================================
    // REMOVE SELECTED IMAGE
    // ========================================
    const removeImage = (index) => {
        const updatedImages = [...images];
        const updatedPreviews = [...previews];

        // Revoke the Object URL to avoid memory leaks
        URL.revokeObjectURL(updatedPreviews[index]);

        updatedImages.splice(index, 1);
        updatedPreviews.splice(index, 1);

        setImages(updatedImages);
        setPreviews(updatedPreviews);
    };

    // ========================================
    // SUBMIT FORM
    // ========================================
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        // Basic client-side validation
        if (Number(formData.discountPrice) > Number(formData.price)) {
            setError("Discount price cannot be higher than original price.");
            return;
        }

        if (images.length === 0) {
            setError("Please upload at least 1 product image.");
            return;
        }

        setLoading(true);

        // Prepare multipart/form-data
        const data = new FormData();
        data.append("name", formData.name);
        data.append("description", formData.description);
        data.append("price", formData.price);
        data.append("discountPrice", formData.discountPrice || formData.price);
        data.append("category", formData.category);
        data.append("brand", formData.brand);
        data.append("stock", formData.stock);

        // Append multiple image files
        images.forEach(image => {
            data.append("images", image);
        });

        try {
            const response = await api.post("/products", data);
            
            if (response.data.success) {
                setSuccess("Product created successfully! Redirecting...");
                
                // Clear form
                setFormData({
                    name: "",
                    description: "",
                    price: "",
                    discountPrice: "",
                    category: "Mobiles",
                    brand: "",
                    stock: ""
                });
                setImages([]);
                setPreviews([]);

                // Redirect to homepage or products page after 2 seconds
                setTimeout(() => {
                    navigate("/products");
                }, 2000);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Failed to create product. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <main className="profile-page">
                <div className="add-product-container">
                    
                    {/* Back Button Header */}
                    <div className="add-product-header">
                        <Link to="/profile" className="back-link">
                            ← Back to Profile
                        </Link>
                        <h1>Add New Product</h1>
                    </div>

                    <div className="add-product-card">
                        {error && <div className="auth-error">{error}</div>}
                        {success && <div className="auth-success">{success}</div>}

                        <form onSubmit={handleSubmit} className="admin-form">
                            
                            {/* Product Name */}
                            <div className="form-group">
                                <label htmlFor="name">Product Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="e.g. Apple iPhone 15 Pro Max (256 GB)"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Brand & Category Rows */}
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="brand">Brand *</label>
                                    <input
                                        type="text"
                                        id="brand"
                                        name="brand"
                                        placeholder="e.g. Apple"
                                        value={formData.brand}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="category">Category *</label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Price, Discount, Stock Rows */}
                            <div className="form-row three-cols">
                                <div className="form-group">
                                    <label htmlFor="price">Original Price (₹) *</label>
                                    <input
                                        type="number"
                                        id="price"
                                        name="price"
                                        placeholder="Original Price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        min="0"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="discountPrice">Discount Price (₹)</label>
                                    <input
                                        type="number"
                                        id="discountPrice"
                                        name="discountPrice"
                                        placeholder="Discounted Price"
                                        value={formData.discountPrice}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="stock">Initial Stock *</label>
                                    <input
                                        type="number"
                                        id="stock"
                                        name="stock"
                                        placeholder="Available stock qty"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="form-group">
                                <label htmlFor="description">Product Description *</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows="5"
                                    placeholder="Enter complete product specifications, warranty details, and overview..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                ></textarea>
                            </div>

                            {/* Image Uploader */}
                            <div className="form-group">
                                <label>Product Images * <span className="label-note">(1 to 5 files)</span></label>
                                <div className="image-upload-wrapper">
                                    <label htmlFor="image-input" className="image-upload-dropzone">
                                        <span className="upload-icon">📷</span>
                                        <span>Click to Upload Images</span>
                                        <span className="upload-limit-text">{images.length}/5 selected</span>
                                    </label>
                                    <input
                                        type="file"
                                        id="image-input"
                                        accept="image/*"
                                        multiple
                                        onChange={handleImageChange}
                                        style={{ display: "none" }}
                                    />
                                </div>

                                {/* Previews Grid */}
                                {previews.length > 0 && (
                                    <div className="image-previews-grid">
                                        {previews.map((preview, index) => (
                                            <div key={index} className="preview-card">
                                                <img src={preview} alt={`Selected ${index + 1}`} />
                                                <button
                                                    type="button"
                                                    className="remove-preview-btn"
                                                    onClick={() => removeImage(index)}
                                                    title="Remove image"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Submit Button */}
                            <div className="form-actions">
                                <button
                                    type="submit"
                                    className="submit-product-btn"
                                    disabled={loading}
                                >
                                    {loading ? "Adding Product..." : "🚀 Add Product"}
                                </button>
                            </div>

                        </form>
                    </div>

                </div>
            </main>
            <Footer />
        </>
    );
}

export default AddProduct;
