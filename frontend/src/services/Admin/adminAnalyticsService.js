import api from "../auth/api";
import {
  FiActivity,
  FiBox,
  FiRefreshCw,
  FiShoppingBag,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";

/**
 * ============================================================================
 * Amihive Backend - Admin Analytics API Service
 * ============================================================================
 * Production Axios API service for all admin store analytics.
 * Adheres strictly to the Amihive Analytics API Guide:
 *  - Base URL: http://localhost:8080/api / https://e-commerce-backend-2-s5hc.onrender.com/api
 *  - Auth: Authorization: Bearer <JWT> with role ADMIN
 *  - Query parameters: startDate, endDate (yyyy-MM-dd)
 *  - Uses api.js (injects Bearer token, unwraps res.data.data, formats rejected errors)
 * ============================================================================
 */

export const adminAnalyticsService = {
  /**
   * Endpoint 1: GET /api/admin/analytics/overview
   * First 5 KPI cards (Total Revenue, Orders, Customers, Avg. Order Value, Conversion Rate + change %)
   * @param {Object} [params] - { startDate, endDate }
   */
  getOverview: (params = {}) => {
    return api.get("/admin/analytics/overview", { params });
  },

  /**
   * Endpoint 2: GET /api/admin/analytics/revenue
   * Revenue Overview line chart (daily data: date, revenue, orders)
   * @param {Object} [params] - { startDate, endDate }
   */
  getRevenue: (params = {}) => {
    return api.get("/admin/analytics/revenue", { params });
  },

  /**
   * Endpoint 3: GET /api/admin/analytics/sales-by-category
   * Sales by Category donut (category, revenue, percentage)
   * @param {Object} [params] - { startDate, endDate }
   */
  getSalesByCategory: (params = {}) => {
    return api.get("/admin/analytics/sales-by-category", { params });
  },

  /**
   * Endpoint 4: GET /api/admin/analytics/traffic
   * Traffic Overview donut (direct, organicSearch, socialMedia, referral, other, totalSessions)
   * @param {Object} [params] - { startDate, endDate }
   */
  getTraffic: (params = {}) => {
    return api.get("/admin/analytics/traffic", { params });
  },

  /**
   * Endpoint 5: GET /api/admin/analytics/customer-metrics
   * Second KPI row (newCustomers, returningCustomers, customerLifetimeValue, refunds, abandonedCarts)
   * @param {Object} [params] - { startDate, endDate }
   */
  getCustomerMetrics: (params = {}) => {
    return api.get("/admin/analytics/customer-metrics", { params });
  },

  /**
   * Endpoint 6: GET /api/admin/analytics/top-products
   * Top Selling Products table (productId, productName, unitsSold, revenue)
   * @param {Object} [params] - { startDate, endDate }
   */
  getTopProducts: (params = {}) => {
    return api.get("/admin/analytics/top-products", { params });
  },

  /**
   * Endpoint 7: GET /api/admin/analytics/customer-acquisition
   * Customer Acquisition totals (newCustomers, returningCustomers)
   * @param {Object} [params] - { startDate, endDate }
   */
  getCustomerAcquisition: (params = {}) => {
    return api.get("/admin/analytics/customer-acquisition", { params });
  },

  /**
   * Endpoint 8: GET /api/admin/analytics/recent-orders
   * Recent Orders table (orderId, customerName, customerEmail, amount, status, orderDate)
   * @param {Object} [params] - { startDate, endDate }
   */
  getRecentOrders: (params = {}) => {
    return api.get("/admin/analytics/recent-orders", { params });
  },
};

// ============================================================================
// HELPER UTILITIES & DATA CONVERTERS
// ============================================================================

/**
 * Format currency amount in Indian Rupees (INR)
 * @param {number|string} amount
 * @returns {string} e.g. "₹12,450"
 */
export function formatInr(amount) {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return "₹0";
  }
  return `₹${Math.round(Number(amount)).toLocaleString("en-IN")}`;
}

/**
 * Format percentage value with sign
 * @param {number|string} pct
 * @returns {string} e.g. "+12.5%" or "-3.2%"
 */
export function formatPercentage(pct) {
  if (pct === null || pct === undefined || isNaN(Number(pct))) {
    return "0.0%";
  }
  const n = Number(pct);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(1)}%`;
}

/**
 * Convert human-readable date filter presets or custom ranges into ISO yyyy-MM-dd query params
 * @param {string} preset
 * @returns {{ startDate: string, endDate: string }}
 */
export function convertDateFilterToRange(preset = "Last 7 Days") {
  const now = new Date();
  const formatYmd = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const endDate = formatYmd(now);

  if (typeof preset === "string") {
    const trimmed = preset.trim();
    if (trimmed === "All Time") {
      return { startDate: "2020-01-01", endDate };
    }

    // Check if it's already a custom range formatted like "yyyy-MM-dd – yyyy-MM-dd", "MMM DD, YYYY – MMM DD, YYYY", or with regular hyphen " - "
    if (trimmed.includes("–") || trimmed.includes(" - ")) {
      const separator = trimmed.includes("–") ? "–" : " - ";
      const parts = trimmed.split(separator).map((s) => s.trim());
      if (parts.length === 2) {
        const d1 = new Date(parts[0]);
        const d2 = new Date(parts[1]);
        if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
          return { startDate: formatYmd(d1), endDate: formatYmd(d2) };
        }
      }
    }

    // Single custom date
    const singleDate = new Date(trimmed);
    if (!isNaN(singleDate.getTime()) && trimmed.length > 5 && (trimmed.includes(",") || trimmed.includes("-") || trimmed.includes("/"))) {
      const ymd = formatYmd(singleDate);
      return { startDate: ymd, endDate: ymd };
    }
  }

  switch (preset) {
    case "Today": {
      return { startDate: endDate, endDate };
    }
    case "Yesterday": {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      const ymd = formatYmd(d);
      return { startDate: ymd, endDate: ymd };
    }
    case "Last 7 Days": {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      return { startDate: formatYmd(d), endDate };
    }
    case "Last 30 Days": {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      return { startDate: formatYmd(d), endDate };
    }
    case "This Month": {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      return { startDate: formatYmd(d), endDate };
    }
    case "Last Month": {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return { startDate: formatYmd(first), endDate: formatYmd(last) };
    }
    case "This Year": {
      const d = new Date(now.getFullYear(), 0, 1);
      return { startDate: formatYmd(d), endDate };
    }
    case "All Time": {
      return { startDate: "2020-01-01", endDate };
    }
    default: {
      // Default: Last 7 Days (today minus 6 days to today)
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      return { startDate: formatYmd(d), endDate };
    }
  }
}

/**
 * Maps raw backend Overview data (Endpoint 1) into the master KpiCard 6-tuple array
 * @param {Object} data
 * @param {string} [periodLabel]
 * @returns {Array<Array>} TOP_KPIS tuples
 */
export function mapOverviewToKpis(data = {}, periodLabel = "vs last period") {
  return [
    [
      "Total Revenue",
      formatInr(data.totalRevenue ?? 0),
      data.revenueChange !== undefined && data.revenueChange !== null ? formatPercentage(data.revenueChange) : "0.0%",
      periodLabel,
      "purple",
      FiActivity,
    ],
    [
      "Orders",
      (data.totalOrders ?? 0).toLocaleString("en-IN"),
      data.ordersChange !== undefined && data.ordersChange !== null ? formatPercentage(data.ordersChange) : "0.0%",
      periodLabel,
      "orange",
      FiShoppingBag,
    ],
    [
      "Customers",
      (data.totalCustomers ?? 0).toLocaleString("en-IN"),
      data.customersChange !== undefined && data.customersChange !== null ? formatPercentage(data.customersChange) : "0.0%",
      periodLabel,
      "blue",
      FiUsers,
    ],
    [
      "Avg. Order Value",
      formatInr(data.averageOrderValue ?? 0),
      data.averageOrderValueChange !== undefined && data.averageOrderValueChange !== null
        ? formatPercentage(data.averageOrderValueChange)
        : "0.0%",
      periodLabel,
      "cyan",
      FiBox,
    ],
    [
      "Conversion Rate",
      `${Number(data.conversionRate ?? 0).toFixed(2)}%`,
      "0.0%", // Conversion rate has no trend field per guide
      periodLabel,
      "green",
      FiTrendingUp,
    ],
  ];
}

/**
 * Maps raw backend Customer Metrics data (Endpoint 5) into the master KpiCard 6-tuple array
 * @param {Object} data
 * @param {string} [periodLabel]
 * @returns {Array<Array>} SECONDARY_KPIS tuples
 */
export function mapCustomerMetricsToKpis(data = {}, periodLabel = "in selected period") {
  return [
    [
      "New Customers",
      (data.newCustomers ?? 0).toLocaleString("en-IN"),
      "",
      periodLabel,
      "purple",
      FiUsers,
    ],
    [
      "Returning Customers",
      (data.returningCustomers ?? 0).toLocaleString("en-IN"),
      "",
      periodLabel,
      "cyan",
      FiRefreshCw,
    ],
    [
      "Customer Lifetime Value",
      formatInr(data.customerLifetimeValue ?? 0),
      "",
      "all-time average",
      "blue",
      FiUserCheck,
    ],
    [
      "Refunds",
      (data.refunds ?? 0).toLocaleString("en-IN"),
      "",
      periodLabel,
      "red",
      FiBox,
    ],
    [
      "Abandoned Carts",
      (data.abandonedCarts ?? 0).toLocaleString("en-IN"),
      "",
      periodLabel,
      "orange",
      FiShoppingBag,
    ],
  ];
}

/**
 * Category palette colors for the category donut chart
 */
const CATEGORY_COLORS = [
  "#0056c3",
  "#fd661d",
  "#7d4ff2",
  "#16a34a",
  "#e11d48",
  "#0891b2",
  "#d97706",
  "#475569",
];

/**
 * Maps category sales response (Endpoint 3) for DonutOverviewCard
 * @param {Array} rawList
 * @returns {{ items: Array, totalRevenue: number }}
 */
export function mapSalesByCategory(rawList = []) {
  if (!Array.isArray(rawList)) return { items: [], totalRevenue: 0 };

  let total = 0;
  const items = rawList.map((item, idx) => {
    const label = item.category || item.categoryName || item.name || "Uncategorized";
    const rev = Number(item.revenue || 0);
    total += rev;
    const pct = item.percentage !== undefined ? `${Number(item.percentage).toFixed(1)}%` : "0%";
    const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
    return {
      label,
      percent: pct,
      value: formatInr(rev),
      color,
      rawRevenue: rev,
    };
  });

  return { items, totalRevenue: total };
}

/**
 * Formats order status for display (e.g. DELIVERED -> Delivered)
 * @param {string} status
 * @returns {string}
 */
export function formatOrderStatus(status) {
  if (!status) return "Pending";
  const upper = String(status).toUpperCase();
  if (upper === "DELIVERED") return "Delivered";
  if (upper === "SHIPPED") return "Shipped";
  if (upper === "PROCESSING") return "Processing";
  if (upper === "CONFIRMED") return "Confirmed";
  if (upper === "PENDING") return "Pending";
  if (upper === "CANCELLED" || upper === "CANCELED") return "Cancelled";
  if (upper === "REFUNDED") return "Refunded";
  if (upper === "RETURNED") return "Returned";
  if (upper === "FAILED") return "Failed";
  return upper.charAt(0) + upper.slice(1).toLowerCase();
}

export default adminAnalyticsService;
