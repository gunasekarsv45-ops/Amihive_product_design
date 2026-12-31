import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Store Health API Service
 * ============================================================================
 * Official Store Health Service adhering to the Store Health API Guide.
 * Base URL: http://localhost:8080/api (or VITE_API_BASE_URL)
 * Endpoint:
 *   GET /api/admin/store-health -> Overall store status & live counts (Admin only)
 * ============================================================================
 */

export const storeHealthService = {
  /**
   * Endpoint 1: GET /api/admin/store-health
   * Retrieves overall system status, database connection, and real-time counts.
   * Every call recounts live from the database.
   *
   * Response payload:
   * {
   *   overallStatus: "EXCELLENT" | "GOOD" | "DEGRADED" | "DOWN",
   *   databaseConnected: boolean,
   *   totalProducts: number,
   *   totalOrders: number,
   *   totalCustomers: number,
   *   totalStaff: number,
   *   lowStockProducts: number,
   *   outOfStockProducts: number,
   *   pendingOrders: number,
   *   pendingReturns: number,
   *   pendingReviews: number,
   *   checkedAt: string // "yyyy-MM-dd HH:mm:ss" server local time
   * }
   *
   * @param {Object} [config] - Axios config
   * @returns {Promise<Object>}
   */
  getStoreHealth: (config = {}) => {
    return api.get("/admin/store-health", config);
  },
};

export default storeHealthService;
