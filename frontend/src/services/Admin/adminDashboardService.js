import api, { ORIGIN, imgUrl } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Dashboard API Service (Overview page)
 * ============================================================================
 * Documentation Version: 22 Oct 2026 | Version 2 (complete)
 *
 * All endpoints run through the Axios client (api.js), which automatically:
 *  - Injects Bearer token from sessionStorage ('amihive_auth')
 *  - Unwraps response.data.data directly
 *  - Formats rejected errors as { status, message, raw }
 */

export const adminDashboardService = {
  /**
   * Part 2 - Endpoint 1: GET /api/admin/analytics/overview
   * Fetches total revenue, orders, customers, AOV, and % change compared to previous period.
   * @param {string} [startDate] - YYYY-MM-DD
   * @param {string} [endDate] - YYYY-MM-DD
   */
  getOverview: (startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return api.get("/admin/analytics/overview", { params });
  },

  /**
   * Part 3 - Endpoint 1: GET /api/admin/analytics/revenue
   * Daily revenue and order counts for the chart.
   * @param {string} [startDate] - YYYY-MM-DD
   * @param {string} [endDate] - YYYY-MM-DD
   */
  getRevenue: (startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return api.get("/admin/analytics/revenue", { params });
  },

  /**
   * Part 4 - Endpoint 1: GET /api/admin/analytics/sales-by-category
   * Category-wise sales revenue and percentage share.
   * @param {string} [startDate] - YYYY-MM-DD
   * @param {string} [endDate] - YYYY-MM-DD
   */
  getSalesByCategory: (startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return api.get("/admin/analytics/sales-by-category", { params });
  },

  /**
   * Part 2 - Endpoint 2: GET /api/admin/inventory/kpis
   * Returns { totalSkus, inStock, lowStock, outOfStock, incomingStock, inventoryValue }.
   */
  getInventoryKpis: () => {
    return api.get("/admin/inventory/kpis");
  },

  /**
   * Part 7 - Endpoint 1: GET /api/admin/inventory/low-stock
   * List of products with stock > 0 and stock <= reorderLevel.
   */
  getLowStock: () => {
    return api.get("/admin/inventory/low-stock");
  },

  /**
   * Part 6 - Endpoint 1: GET /api/admin/banners
   * List of all banners. Frontend filters status === 'ACTIVE'.
   */
  getBanners: () => {
    return api.get("/admin/banners");
  },

  /**
   * Part 8 - Endpoint 1: GET /api/admin/analytics/recent-orders
   * Latest 10 orders across all statuses.
   * @param {string} [startDate] - YYYY-MM-DD
   * @param {string} [endDate] - YYYY-MM-DD
   */
  getRecentOrders: (startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return api.get("/admin/analytics/recent-orders", { params });
  },

  /**
   * Part 8 - Endpoint 2: GET /api/admin/orders/count
   * Total number of orders in database.
   */
  getOrderCount: () => {
    return api.get("/admin/orders/count");
  },

  /**
   * Part 8 - Endpoint 3 (Optional): GET /api/admin/orders
   * All orders (used to enrich recent orders with itemCount, payment, shipping).
   */
  getAllOrders: () => {
    return api.get("/admin/orders");
  },

  /**
   * Part 5 - Endpoint 1: GET /api/admin/payments
   * Full list of payments sorted by createdAt descending.
   */
  getPayments: (params = {}) => {
    return api.get("/admin/payments", { params });
  },

  /**
   * Part 9 - Endpoint 1: GET /api/admin/store-health
   * Overall system health, database connection, pending order/return/review counts.
   */
  getStoreHealth: () => {
    return api.get("/admin/store-health");
  },

  /**
   * Part 8 - Endpoint 4: PUT /api/admin/orders/{orderId}/status
   * Updates status of an order.
   * @param {number|string} orderId
   * @param {Object} body - { status, tracking, note, notify }
   */
  updateOrderStatus: (orderId, body) => {
    const id = String(orderId).replace(/^#/, "");
    return api.put(`/admin/orders/${id}/status`, body);
  },

  /**
   * Part 9 - Notifications: GET /api/notifications/unread/count
   * Admin's unread notifications count.
   */
  getUnreadNotificationsCount: () => {
    return api.get("/notifications/unread/count");
  },

  /**
   * Part 9 - Notifications: GET /api/notifications/unread
   * Admin's unread notifications list.
   */
  getUnreadNotifications: () => {
    return api.get("/notifications/unread");
  },

  /**
   * Part 9 - Notifications: PUT /api/notifications/read-all
   * Mark all notifications as read.
   */
  markAllNotificationsRead: () => {
    return api.put("/notifications/read-all");
  },

  /**
   * Helper to resolve relative image URLs to backend origin or public assets.
   */
  resolveImageUrl: (url) => {
    return imgUrl(url);
  },
};

export default adminDashboardService;
