import api, { ORIGIN } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Orders API Service
 * ============================================================================
 * Built on the shared Axios client.
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN'
 * - Automatically unwraps response.data.data
 * - Formats rejected errors as { status, message, raw }
 */

/**
 * Converts any order identifier into the numeric database id.
 * Handles: 12, "12", "#12", "#AMH12", "#AMH-12", "AMH-12"
 * NOTE: Prefer passing the real database id (rawId). This is only a safe fallback.
 */
export const toApiId = (val) => {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    val = val.rawId != null ? val.rawId : val.id != null ? val.id : val.orderNumber || "";
  }
  const str = String(val).trim();
  if (/^\d+$/.test(str)) return str;
  const cleaned = str.replace(/^#/, "").replace(/^AMH-?/i, "");
  const digits = cleaned.match(/\d+/);
  return digits ? digits[0] : cleaned;
};

export const adminOrderService = {
  /**
   * 1. GET ALL ORDERS
   * Endpoint: GET /api/admin/orders
   */
  getAllOrders: (config = {}) => {
    return api.get("/admin/orders", config);
  },

  /**
   * 2. GET ORDER BY ID
   * Endpoint: GET /api/admin/orders/{orderId}
   */
  getOrderById: (orderId, config = {}) => {
    return api.get(`/admin/orders/${toApiId(orderId)}`, config);
  },

  /**
   * 3. GET TOTAL ORDER COUNT
   * Endpoint: GET /api/admin/orders/count
   */
  getOrderCount: (config = {}) => {
    return api.get("/admin/orders/count", config);
  },

  /**
   * 4. GET ADMIN DASHBOARD / ORDER METRICS
   * Endpoint: GET /api/admin/dashboard
   */
  getDashboardStats: (config = {}) => {
    return api.get("/admin/dashboard", config);
  },

  /**
   * 5. UPDATE ORDER STATUS
   * Endpoint: PUT /api/admin/orders/{orderId}/status
   * Request Body: { status?, paymentStatus?, tracking?, note?, notify? }
   */
  updateOrderStatus: (orderId, payload) => {
    return api.put(`/admin/orders/${toApiId(orderId)}/status`, payload);
  },

  /**
   * 5b. UPDATE ORDER PAYMENT STATUS
   * Endpoint: PUT /api/admin/orders/{orderId}/payment-status
   * Request Body: { paymentStatus, note? }
   */
  updateOrderPaymentStatus: (orderId, payload) => {
    return api.put(`/admin/orders/${toApiId(orderId)}/payment-status`, payload);
  },

  /**
   * 6. CREATE ORDER FROM ADMIN CONSOLE
   * Endpoint: POST /api/admin/orders
   */
  createAdminOrder: (payload) => {
    return api.post("/admin/orders", payload);
  },

  /**
   * 7. GET CUSTOMERS (for customer picker in Create Order modal)
   * Endpoint: GET /api/admin/customers
   */
  getCustomers: (keyword = "") => {
    const params = {};
    if (keyword) params.keyword = keyword;
    return api.get("/admin/customers", { params });
  },

  /**
   * 8. GET PRODUCTS (for product catalog picker in Create Order modal)
   * Endpoint: GET /api/admin/products
   */
  getProducts: () => {
    return api.get("/admin/products");
  },

  /**
   * 9. GET ORDER TRACKING TIMELINE
   * Endpoint: GET /api/orders/{orderId}/tracking
   */
  getOrderTracking: (orderId) => {
    return api.get(`/orders/${toApiId(orderId)}/tracking`);
  },

  /**
   * 10. CANCEL ORDER (Direct cancellation)
   * Endpoint: PUT /api/orders/{orderId}/cancel
   */
  cancelOrder: (orderId) => {
    return api.put(`/orders/${toApiId(orderId)}/cancel`);
  },

  /**
   * Helper: Resolves backend image URL with ORIGIN prefix if relative
   */
  resolveImageUrl: (url) => {
    if (!url || typeof url !== "string") return "";
    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("data:")
    ) {
      return url;
    }
    const cleanOrigin = (
      ORIGIN || (typeof window !== "undefined" ? window.location.origin : "")
    ).replace(/\/$/, "");
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${cleanOrigin}${cleanPath}`;
  },
};

export default adminOrderService;