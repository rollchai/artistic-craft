import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <nav>
            {isAuthenticated ? (
                <>
                    <span>Welcome, {user.name}</span>

                    <button onClick={logout}>
                        Logout
                    </button>
                </>
            ) : (
                <span>Please Login</span>
            )}
        </nav>
    );
};

export default Navbar;