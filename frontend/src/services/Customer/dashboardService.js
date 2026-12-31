import api from "../auth/api";

/**
 * ============================================================================
 * Admin Dashboard & Analytics API Service
 * ============================================================================
 * Configured using Axios (`api` client with authentication interceptors).
 * Provides endpoints for dashboard overview, revenue trends, category sales,
 * payments, active banners, low stock inventory, and detailed analytics.
 *
 * NOTE: As per instruction, this service defines and exposes all backend
 * endpoints for the admin dashboard and analytics, ready for future integration.
 */

// ============================================================================
// 1. DASHBOARD & OVERVIEW ENDPOINTS
// ============================================================================

/**
 * Get high-level analytics overview (KPIs: revenue, orders, customers, AOV, conversion rate)
 * @param {Object} [params] - Query parameters
 * @param {string} [params.startDate] - ISO date string (YYYY-MM-DD)
 * @param {string} [params.endDate] - ISO date string (YYYY-MM-DD)
 * @returns {Promise<Object>} AnalyticsOverviewResponse { totalRevenue, totalOrders, totalCustomers, averageOrderValue, conversionRate, revenueChange, ordersChange, customersChange, averageOrderValueChange }
 */
export const getDashboardOverview = (params = {}) => {
  return api.get("/admin/analytics/overview", { params });
};

/**
 * Get administrative dashboard summary stats (product, order, user totals & order status counts)
 * @returns {Promise<Object>} { totalProducts, totalOrders, totalUsers, totalSales, pendingOrders, deliveredOrders, cancelledOrders, returnedOrders }
 */
export const getDashboardStatistics = () => {
  return api.get("/admin/dashboard");
};

// ============================================================================
// 2. REVENUE & FINANCIAL ANALYTICS
// ============================================================================

/**
 * Get time-series revenue and order counts for charts
 * @param {Object} [params] - Query parameters
 * @param {string} [params.startDate] - ISO date string (YYYY-MM-DD)
 * @param {string} [params.endDate] - ISO date string (YYYY-MM-DD)
 * @returns {Promise<Array>} List of RevenueDataResponse { date, revenue, orders }
 */
export const getRevenueAnalytics = (params = {}) => {
  return api.get("/admin/analytics/revenue", { params });
};

/**
 * Get category-wise sales revenue breakdown
 * @param {Object} [params] - Query parameters
 * @param {string} [params.startDate] - ISO date string (YYYY-MM-DD)
 * @param {string} [params.endDate] - ISO date string (YYYY-MM-DD)
 * @returns {Promise<Array>} List of CategorySalesResponse { categoryId, categoryName, revenue, percentage }
 */
export const getCategorySalesAnalytics = (params = {}) => {
  return api.get("/admin/analytics/sales-by-category", { params });
};

// ============================================================================
// 3. PAYMENTS & TRANSACTIONS
// ============================================================================

/**
 * Get recent payments / transactions with optional filtering
 * @param {Object} [params] - Query parameters
 * @param {string} [params.status] - Filter by status (SUCCESS, PENDING, FAILED, REFUNDED)
 * @param {string} [params.method] - Filter by method (UPI, CARD, COD, etc.)
 * @param {string} [params.gateway] - Filter by gateway (Razorpay, Stripe, etc.)
 * @param {string} [params.fromDate] - Start date (YYYY-MM-DD)
 * @param {string} [params.toDate] - End date (YYYY-MM-DD)
 * @returns {Promise<Array>} List of PaymentResponse
 */
export const getRecentPayments = (params = {}) => {
  return api.get("/admin/payments", { params });
};

/**
 * Get payment KPI summary (collected, pending, refunded, failure rate, gateway split)
 * @returns {Promise<Object>} PaymentKpiData
 */
export const getPaymentKpis = () => {
  return api.get("/admin/payments/kpis");
};

// ============================================================================
// 4. MARKETING / ACTIVE BANNERS
// ============================================================================

/**
 * Get active promotional banners displayed on the storefront
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Array>} List of BannerResponse
 */
export const getActiveBanners = (params = {}) => {
  return api.get("/admin/banners", {
    params: { status: "ACTIVE", ...params },
  });
};

// ============================================================================
// 5. INVENTORY & STOCK ALERTS
// ============================================================================

/**
 * Get products that have fallen below reorder / low-stock thresholds
 * @returns {Promise<Array>} List of InventoryResponse
 */
export const getLowStockInventory = () => {
  return api.get("/admin/inventory/low-stock");
};

// ============================================================================
// 6. ORDERS & ORDER METRICS
// ============================================================================

/**
 * Get recent orders summary for analytics & dashboard
 * @param {Object} [params] - Query parameters
 * @param {string} [params.startDate] - ISO date string (YYYY-MM-DD)
 * @param {string} [params.endDate] - ISO date string (YYYY-MM-DD)
 * @returns {Promise<Array>} List of RecentOrderResponse { id, orderNumber, customerName, totalAmount, status, createdAt }
 */
export const getRecentOrders = (params = {}) => {
  return api.get("/admin/analytics/recent-orders", { params });
};

/**
 * Get full admin orders list
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Array>} List of OrderResponse
 */
export const getAllOrders = (params = {}) => {
  return api.get("/admin/orders", { params });
};

/**
 * Get total order count from database
 * @returns {Promise<number>} Total count
 */
export const getOrderCount = () => {
  return api.get("/admin/orders/count");
};

// ============================================================================
// 7. DEEP ANALYTICS ENDPOINTS
// ============================================================================

/**
 * Get store traffic metrics (pageviews, unique visitors, devices, referrers)
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Object>} TrafficResponse
 */
export const getTrafficAnalytics = (params = {}) => {
  return api.get("/admin/analytics/traffic", { params });
};

/**
 * Get customer retention and lifetime metrics
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Object>} CustomerMetricsResponse
 */
export const getCustomerMetrics = (params = {}) => {
  return api.get("/admin/analytics/customer-metrics", { params });
};

/**
 * Get top-selling products by volume and revenue
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Array>} List of TopProductResponse
 */
export const getTopProducts = (params = {}) => {
  return api.get("/admin/analytics/top-products", { params });
};

/**
 * Get customer acquisition channels and conversion data
 * @param {Object} [params] - Query parameters
 * @returns {Promise<Object>} CustomerAcquisitionResponse
 */
export const getCustomerAcquisition = (params = {}) => {
  return api.get("/admin/analytics/customer-acquisition", { params });
};

export default {
  getDashboardOverview,
  getDashboardStatistics,
  getRevenueAnalytics,
  getCategorySalesAnalytics,
  getRecentPayments,
  getPaymentKpis,
  getActiveBanners,
  getLowStockInventory,
  getRecentOrders,
  getAllOrders,
  getOrderCount,
  getTrafficAnalytics,
  getCustomerMetrics,
  getTopProducts,
  getCustomerAcquisition,
};
