import api from "./axios";
import { setAccessToken, clearAccessToken } from "../services/token.service";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);

  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  const accessToken = response.data.data.accessToken;

  setAccessToken(accessToken);

  return response.data;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    clearAccessToken();
  }
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};