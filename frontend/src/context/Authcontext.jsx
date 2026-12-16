import { createContext, useContext, useEffect, useState } from "react";
import api, { refreshAccessToken } from '../api/axios'
import {
    loginUser as loginApi,
    logoutUser as logoutApi,
    registerUser as registerApi
} from "../api/auth.api";

import { clearAccessToken } from "../service/token.service";
const AuthContext = createContext(null)
const SESSION_HINT_KEY = "auth:hasSession";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    // Restore user session when application starts.
    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            if (!localStorage.getItem(SESSION_HINT_KEY)) {
                if (isMounted) {
                    setUser(null);
                    setLoading(false);
                }
                return;
            }

            try {
                await refreshAccessToken();
                const userResponse = await api.get("/auth/me");
                if (isMounted) {
                    setUser(userResponse.data.data.user);
                }
            } catch {
                localStorage.removeItem(SESSION_HINT_KEY);
                clearAccessToken();
                if (isMounted) {
                    setUser(null);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        initializeAuth();

        return () => {
            isMounted = false;
        };
    }, [])

    useEffect(() => {
        const handleSessionExpired = () => {
            localStorage.removeItem(SESSION_HINT_KEY);
            clearAccessToken();
            setUser(null);
        };

        window.addEventListener(
            "auth:session-expired",
            handleSessionExpired
        );

        return () => {
            window.removeEventListener(
                "auth:session-expired",
                handleSessionExpired
            );
        };
    }, []);

    const login = async (credentials) => {
        const response = await loginApi(credentials);
        // Fetch authenticated user details.
        const userResponse = await api.get("/auth/me");

        localStorage.setItem(SESSION_HINT_KEY, "1");
        setUser(userResponse.data.data.user);

        return response;
    };

    const register = async (userData) => {
        return await registerApi(userData)
    }

    // Logout
    const logout = async () => {
        try {
            await logoutApi();
        } finally {
            localStorage.removeItem(SESSION_HINT_KEY);
            setUser(null);
            clearAccessToken();
        }
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
    }
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        )
    }
    return context
}