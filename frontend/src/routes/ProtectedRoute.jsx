
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/Authcontext";

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading, isAuthenticated } = useAuth();

    // 1. Wait until authentication is checked
    if (loading) {
        return <div>Checking authentication...</div>;
    }

    // 2. If user is not logged in, redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // 3. Check whether the user's role is allowed
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // 4. Allow access to the requested route
    return <Outlet />;
};

export default ProtectedRoute;
