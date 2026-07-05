import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  try {
    const authState = localStorage.getItem("wellness-auth");
    if (authState) {
      const parsed = JSON.parse(authState);
      if (parsed?.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
  } catch (error) {
    console.warn("Auth token not attached:", error);
  }

  return config;
});

export default api;