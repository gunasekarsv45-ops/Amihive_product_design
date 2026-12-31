import axios from "axios";
import { API_BASE_URL } from "../../config/api";

const BASE_URL = API_BASE_URL || "http://localhost:8585/api";
const ORIGIN = BASE_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach Bearer token if present
api.interceptors.request.use(
  (config) => {
    try {
      const stored =
        JSON.parse(sessionStorage.getItem("amihive_auth") || "null") ||
        JSON.parse(localStorage.getItem("amihive_auth") || "null");
      const token =
        stored?.token ||
        sessionStorage.getItem("token") ||
        localStorage.getItem("token");
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore JSON parse errors for non-auth sessions
    }

    // Allow browser / Axios to automatically attach multipart/form-data boundary
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: return res.data.data, reject structured error object
api.interceptors.response.use(
  (res) => {
    // Every backend response has shape: { success, message, data, error }
    // As per specification, extract response.data.data
    if (res?.data && Object.prototype.hasOwnProperty.call(res.data, "data")) {
      return res.data.data;
    }
    return res.data;
  },
  (err) => {
    const status = err.response?.status;
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "An unexpected network error occurred";
    return Promise.reject({
      status,
      message,
      name: err.name,
      code: err.code,
      raw: err,
    });
  }
);

/**
 * Normalizes image URLs according to API Guide Note 1:
 * If imageUrl starts with http, use it as it is. Otherwise prefix origin.
 */
export function imgUrl(u) {
  if (!u || typeof u !== "string") return "";
  if (u.includes(";")) {
    return u
      .split(";")
      .map((item) => imgUrl(item.trim()))
      .filter(Boolean)
      .join(";");
  }
  const trimmed = u.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (
    trimmed.startsWith("/images/") ||
    trimmed.startsWith("images/") ||
    trimmed.startsWith("/favicon") ||
    trimmed.startsWith("favicon") ||
    trimmed.startsWith("/store-logo") ||
    trimmed.startsWith("store-logo")
  ) {
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  }
  return `${ORIGIN}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export { ORIGIN, BASE_URL };
export default api;
