import { Navigate } from "react-router-dom";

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
