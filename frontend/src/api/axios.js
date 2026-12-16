import axios from "axios";

import { getAccessToken, setAccessToken, clearAccessToken, } from "../service/token.service";

const Base_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
    baseURL: `${Base_URL}/api/v1`,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})

const refreshClient = axios.create({
    baseURL: `${Base_URL}/api/v1`,
    withCredentials: true
})
let refreshPromise = null;

// Deduplicate concurrent refresh calls (including React StrictMode double-mount)
export const refreshAccessToken = ({ notifyOnError = false } = {}) => {
    if (!refreshPromise) {
        refreshPromise = refreshClient
            .post("/auth/refresh")
            .then((response) => {
                const newAccessToken = response.data.data.accessToken;
                setAccessToken(newAccessToken);
                return newAccessToken;
            })
            .catch((refreshError) => {
                clearAccessToken();
                if (notifyOnError) {
                    window.dispatchEvent(new Event("auth:session-expired"));
                }
                throw refreshError;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

// attach access token to every API request
api.interceptors.request.use(
    (config) => {
        const token = getAccessToken()
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config
    },
    (error) => Promise.reject(error)
)
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes("/auth/login") ||
            originalRequest.url?.includes("/auth/refresh")
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const newAccessToken = await refreshAccessToken({ notifyOnError: true });

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;