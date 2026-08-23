import { Navigate } from "react-router-dom";

// ========================================
// ADMIN ROUTE GUARD
// ========================================
//
// Protects paths to make sure that only logged in users 
// with the 'admin' (seller) role can view children components.
// Otherwise redirects them back to the Home page.
//
// ========================================

function AdminRoute({ children }) {
    const storedUser = localStorage.getItem("user");
    let user = null;

    if (storedUser) {
        try {
            user = JSON.parse(storedUser);
        } catch {
            user = null;
        }
    }

    // Check if user is logged in and has admin role
    if (!user || user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default AdminRoute;
