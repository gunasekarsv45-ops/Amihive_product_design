import axios from "axios";
import { API_BASE_URL } from "../../config/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach authentication token
apiClient.interceptors.request.use(
  (config) => {
    try {
      const stored =
        JSON.parse(sessionStorage.getItem("amihive_auth") || "null") ||
        JSON.parse(localStorage.getItem("amihive_auth") || "null");
      const token = stored?.token || sessionStorage.getItem("token") || localStorage.getItem("token");
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore JSON parse errors for non-auth sessions
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error formatting
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Note 12: If a call fails, the message is in response.data.message
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred";
    error.customMessage = message;
    return Promise.reject(error);
  }
);

/**
 * Normalizes image URLs according to API Guide Note 1:
 * If imageUrl starts with http(s), use as is. Otherwise prepend backend host.
 */
export const getImageUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, "");
  return `${backendOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
};

export default apiClient;
