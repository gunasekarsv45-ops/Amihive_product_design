import api, { imgUrl } from "../auth/api";

/**
 * Profile & Account Overview API Service
 * Amihive Backend - Cart & Profile Page API Reference (Section 3.1 & 3.2)
 *
 * Endpoints:
 * 1. GET /api/profile       -> Profile info & stats (id, name, email, mobile, country, role, memberSince, orderCount, totalSpent, wishlistCount, addressCount)
 * 2. PUT /api/profile       -> Update profile name & mobile ({ name, mobile })
 * 3. GET /api/orders        -> User's orders list (newest first)
 * 4. GET /api/home/recommended (or /api/products) -> Recommended product curations
 */
export const profileService = {
  /**
   * Endpoint 1: GET /api/profile
   * Fetches user profile, membership details, and counters.
   */
  getProfile: (config = {}) => {
    return api.get("/profile", config);
  },

  /**
   * Endpoint 2: PUT /api/profile
   * Updates name and/or mobile. Body: { name, mobile }
   */
  updateProfile: (payload, config = {}) => {
    return api.put("/profile", payload, config);
  },

  /**
   * Endpoint 3: GET /api/orders
   * Fetches list of orders, newest first.
   */
  getOrders: (config = {}) => {
    return api.get("/orders", config);
  },

  /**
   * Endpoint 4: GET /api/home/recommended (public)
   * Fetches recommended timepieces for the overview strip.
   */
  getRecommended: (limit = 4, config = {}) => {
    return api
      .get("/home/recommended", {
        ...config,
        params: { limit: Math.min(12, Math.max(1, limit)), ...(config.params || {}) },
      })
      .catch(() => {
        return api.get("/products", {
          ...config,
          params: { limit: Math.min(12, Math.max(1, limit)), ...(config.params || {}) },
        });
      });
  },
};

export { imgUrl };
export default profileService;
