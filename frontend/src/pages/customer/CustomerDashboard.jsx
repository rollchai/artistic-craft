
import { useAuth } from "../../context/Authcontext";

const CustomerDashboard = () => {
    const { user, logout } = useAuth();

    return (
        <div>
            <h1>Customer Dashboard</h1>

            <p>Welcome, {user?.name}</p>
            <p>Email: {user?.email}</p>
            <p>Role: {user?.role}</p>

            <button onClick={logout}>
                Logout
            </button>
        </div>
    );
};

export default CustomerDashboard;
