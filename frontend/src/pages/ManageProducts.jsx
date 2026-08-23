import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { getImageUrl } from "../services/api";
import { getProducts } from "../services/productService";
import { toast } from "../components/Toast";

// ========================================
// MANAGE PRODUCTS PAGE (ADMIN ONLY)
// ========================================

function ManageProducts() {
    const navigate = useNavigate();

    // ========================================
    // STATE LOGIC
    // ========================================
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [editingProduct, setEditingProduct] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: "",
        brand: "",
        category: "",
        price: "",
        discountPrice: "",
        stock: "",
        description: ""
    });

    // Images editing states
    const [existingImages, setExistingImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);

    const categories = [
        "Mobiles",
        "Laptops",
        "TV",
        "Electronics",
        "Fashion",
        "Home",
        "Appliances",
        "Beauty",
        "Grocery"
    ];

    // ========================================
    // FETCH PRODUCTS
    // ========================================
    const fetchAllProducts = async () => {
        try {
            setLoading(true);
            // Fetch all products (limit high so admin can see them)
            const data = await getProducts({ limit: 100 });
            setProducts(data.products || []);
        } catch (error) {
            console.error("Fetch products failed:", error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllProducts();
    }, []);

    // ========================================
    // DELETE PRODUCT
    // ========================================
    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
            return;
        }

        try {
            await api.delete(`/products/${id}`);
            toast.success("Product deleted successfully!");
            // Refresh list
            setProducts(products.filter(p => p._id !== id));
        } catch (error) {
            console.error("Delete failed:", error);
            toast.error(error.response?.data?.message || "Failed to delete product");
        }
    };

    // ========================================
    // EDIT MODAL TRIGGER
    // ========================================
    const openEditModal = (product) => {
        setEditingProduct(product);
        setEditFormData({
            name: product.name || "",
            brand: product.brand || "",
            category: product.category || "Mobiles",
            price: product.price || "",
            discountPrice: product.discountPrice || "",
            stock: product.stock || "",
            description: product.description || ""
        });
        setExistingImages(product.images || []);
        setNewImages([]);
        setNewImagePreviews([]);
    };

    const closeEditModal = () => {
        setEditingProduct(null);
    };

    // ========================================
    // EDIT FORM HANDLERS
    // ========================================
    const handleEditChange = (e) => {
        setEditFormData({
            ...editFormData,
            [e.target.name]: e.target.value
        });
    };

    const handleNewImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (existingImages.length + newImages.length + files.length > 5) {
            toast.error("Total images cannot exceed 5.");
            return;
        }
        const updatedNewImages = [...newImages, ...files];
        setNewImages(updatedNewImages);
        const previews = updatedNewImages.map(file => URL.createObjectURL(file));
        setNewImagePreviews(previews);
    };

    const removeExistingImage = (index) => {
        setExistingImages(existingImages.filter((_, i) => i !== index));
    };

    const removeNewImage = (index) => {
        const updatedNewImages = newImages.filter((_, i) => i !== index);
        setNewImages(updatedNewImages);
        const previews = updatedNewImages.map(file => URL.createObjectURL(file));
        setNewImagePreviews(previews);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!editFormData.name.trim() || !editFormData.brand.trim() || !editFormData.price || editFormData.stock === "") {
            toast.error("Please fill in all required fields.");
            return;
        }

        if (existingImages.length + newImages.length === 0) {
            toast.error("At least 1 product image is required.");
            return;
        }

        try {
            // Build Multipart Form Data
            const formData = new FormData();
            formData.append("name", editFormData.name.trim());
            formData.append("brand", editFormData.brand.trim());
            formData.append("category", editFormData.category);
            formData.append("price", Number(editFormData.price));
            
            if (editFormData.discountPrice) {
                formData.append("discountPrice", Number(editFormData.discountPrice));
            }
            
            formData.append("stock", Number(editFormData.stock));
            formData.append("description", editFormData.description.trim());
            
            // Append remaining existing images
            formData.append("images", JSON.stringify(existingImages));
            
            // Append newly uploaded images
            newImages.forEach(file => {
                formData.append("images", file);
            });

            const response = await api.put(`/products/${editingProduct._id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            toast.success(response.data?.message || "Product updated successfully!");
            closeEditModal();
            // Refresh local catalog
            fetchAllProducts();
        } catch (error) {
            console.error("Update failed:", error);
            toast.error(error.response?.data?.message || "Failed to update product");
        }
    };

    // ========================================
    // FILTER PRODUCTS BY SEARCH
    // ========================================
    const filteredProducts = products.filter(product => {
        const query = search.toLowerCase();
        return (
            product.name?.toLowerCase().includes(query) ||
            product.brand?.toLowerCase().includes(query) ||
            product.category?.toLowerCase().includes(query)
        );
    });

    // ========================================
    // RENDER VIEW
    // ========================================
    return (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Navbar />

            <main className="manage-products-page">
                
                {/* HEADER ROW */}
                <div className="manage-header">
                    <Link to="/profile" className="back-link">
                        ← Back to Profile
                    </Link>
                    <h1>Product Management Dashboard</h1>
                </div>

                {/* SEARCH FILTER */}
                <div className="search-filter-box">
                    <input
                        type="text"
                        placeholder="🔍 Search products by name, brand, or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* PRODUCTS LIST GRID/TABLE */}
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading products catalog...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="empty-state">
                        <p>No matching products found.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="manage-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Product Name</th>
                                    <th>Brand</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((product) => {
                                    const imgUrl = getImageUrl(product.images && product.images[0]);
                                    return (
                                        <tr key={product._id}>
                                            <td className="col-img">
                                                <img src={imgUrl} alt={product.name} />
                                            </td>
                                            <td className="col-name">
                                                <Link to={`/products/${product._id}`} className="p-title">
                                                    {product.name}
                                                </Link>
                                            </td>
                                            <td>{product.brand}</td>
                                            <td>
                                                <span className="cat-tag">{product.category}</span>
                                            </td>
                                            <td>
                                                <div className="col-price">
                                                    <span className="p-price">₹{(product.discountPrice || product.price).toLocaleString()}</span>
                                                    {product.discountPrice && (
                                                        <span className="p-orig">₹{product.price.toLocaleString()}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={product.stock <= 0 ? "out-of-stock" : "in-stock"}>
                                                    {product.stock} left
                                                </span>
                                            </td>
                                            <td>
                                                <div className="col-actions">
                                                    <button
                                                        onClick={() => openEditModal(product)}
                                                        className="action-btn edit-btn"
                                                    >
                                                        ✏️ Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product._id, product.name)}
                                                        className="action-btn delete-btn"
                                                    >
                                                        ✕ Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ========================================
                    EDIT MODAL OVERLAY
                ======================================== */}
                {editingProduct && (
                    <div className="modal-overlay" onClick={closeEditModal}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Edit Product Details</h2>
                                <button className="modal-close-btn" onClick={closeEditModal}>✕</button>
                            </div>

                            <form onSubmit={handleEditSubmit} className="admin-form">
                                <div className="form-group">
                                    <label>Product Name <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={editFormData.name}
                                        onChange={handleEditChange}
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Brand <span className="req">*</span></label>
                                        <input
                                            type="text"
                                            name="brand"
                                            value={editFormData.brand}
                                            onChange={handleEditChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Category <span className="req">*</span></label>
                                        <select
                                            name="category"
                                            value={editFormData.category}
                                            onChange={handleEditChange}
                                        >
                                            {categories.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row three-cols">
                                    <div className="form-group">
                                        <label>Price (₹) <span className="req">*</span></label>
                                        <input
                                            type="number"
                                            name="price"
                                            value={editFormData.price}
                                            onChange={handleEditChange}
                                            min="0"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Discount Price (₹)</label>
                                        <input
                                            type="number"
                                            name="discountPrice"
                                            value={editFormData.discountPrice}
                                            onChange={handleEditChange}
                                            min="0"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Stock Quantity <span className="req">*</span></label>
                                        <input
                                            type="number"
                                            name="stock"
                                            value={editFormData.stock}
                                            onChange={handleEditChange}
                                            min="0"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={editFormData.description}
                                        onChange={handleEditChange}
                                        rows="4"
                                    />
                                </div>

                                {/* IMAGE MANAGEMENT */}
                                <div className="form-group">
                                    <label>Product Images <span className="label-note">(1 to 5 total images)</span></label>
                                    
                                    {/* Upload trigger */}
                                    <div className="image-upload-wrapper" style={{ marginBottom: "16px" }}>
                                        <label htmlFor="edit-image-input" className="image-upload-dropzone" style={{ padding: "16px", cursor: "pointer", border: "1px dashed var(--border-medium)", borderRadius: "var(--radius-sm)", display: "flex", flexDirection: "column", alignItems: "center", background: "#fafafa" }}>
                                            <span className="upload-icon" style={{ fontSize: "20px", marginBottom: "4px" }}>📷</span>
                                            <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Click to add new image files</span>
                                            <span className="upload-limit-text" style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                                                {existingImages.length + newImages.length}/5 total selected
                                            </span>
                                        </label>
                                        <input
                                            type="file"
                                            id="edit-image-input"
                                            accept="image/*"
                                            multiple
                                            onChange={handleNewImageChange}
                                            style={{ display: "none" }}
                                        />
                                    </div>

                                    {/* Previews Grid for existing and new images */}
                                    {(existingImages.length > 0 || newImagePreviews.length > 0) && (
                                        <div className="image-previews-grid" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "10px" }}>
                                            {/* Existing Images */}
                                            {existingImages.map((img, index) => (
                                                <div key={`existing-${index}`} className="preview-card" style={{ position: "relative", border: "1px solid var(--border-light)", borderRadius: "var(--radius-sm)", overflow: "hidden", height: "70px", background: "white", padding: "4px" }}>
                                                    <img src={getImageUrl(img)} alt={`Existing ${index + 1}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                                                    <button
                                                        type="button"
                                                        className="remove-preview-btn"
                                                        onClick={() => removeExistingImage(index)}
                                                        title="Delete image"
                                                        style={{ position: "absolute", top: "2px", right: "2px", background: "rgba(0,0,0,0.6)", color: "white", border: "none", borderRadius: "50%", width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", cursor: "pointer" }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                            
                                            {/* New Images */}
                                            {newImagePreviews.map((preview, index) => (
                                                <div key={`new-${index}`} className="preview-card" style={{ position: "relative", border: "1px solid var(--fk-blue-light)", borderRadius: "var(--radius-sm)", overflow: "hidden", height: "70px", background: "white", padding: "4px" }}>
                                                    <img src={preview} alt={`Selected ${index + 1}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                                                    <button
                                                        type="button"
                                                        className="remove-preview-btn"
                                                        onClick={() => removeNewImage(index)}
                                                        title="Remove file"
                                                        style={{ position: "absolute", top: "2px", right: "2px", background: "rgba(229,57,53,0.85)", color: "white", border: "none", borderRadius: "50%", width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", cursor: "pointer" }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="modal-actions">
                                    <button type="button" className="cancel-btn" onClick={closeEditModal}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="save-btn">
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default ManageProducts;
