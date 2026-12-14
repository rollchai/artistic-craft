import { children, createContext, useContext, useEffect, useState } from "react";
import api from '../api/axios'
import {
    loginUser as loginApi,
    logoutUser as logoutApi,
    registerUser as registerApi
} from "../api/auth.api";

import { setAccessToken, clearAcessToken } from "../service/token.service";
const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    // Restore user session when application starts.
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const response = await api.post("/auth/refresh");
                setAccessToken(response.data.data.accessToken)
                const userResponse = await api.get("/auth/me");
                setUser(userResponse.data.data.user)
            } catch (error) {
                clearAcessToken();
                setUser(null);
            }
            finally {
                setLoading(false);
            }
        };
        initializeAuth();
    }, [])

    const login = async (credentials) => {
        const response = await loginApi(credentials);
        // Fetch authenticated user details.
        const userResponse = await api.get("/auth/me");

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
            setUser(null);
            clearAcessToken();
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