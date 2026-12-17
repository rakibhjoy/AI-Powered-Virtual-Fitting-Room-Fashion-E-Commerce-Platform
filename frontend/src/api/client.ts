import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "/api";
export const AI_SERVICE_URL =
  import.meta.env.VITE_AI_SERVICE_URL ?? "";

function getOrCreateGuestSession(): string {
  const key = "atelier_v_cart_session";
  let value = localStorage.getItem(key);
  if (!value) {
    value = `guest_${Math.random().toString(36).slice(2, 12)}_${Date.now()}`;
    localStorage.setItem(key, value);
  }
  return value;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("atelier_v_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers["X-Cart-Session"] = getOrCreateGuestSession();
  return config;
});

export const aiClient = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: 45000,
});

