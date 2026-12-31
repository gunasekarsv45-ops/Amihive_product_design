import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminAnalyticsService, {
  convertDateFilterToRange,
  mapOverviewToKpis,
  mapCustomerMetricsToKpis,
  mapSalesByCategory,
  formatOrderStatus,
  formatInr,
} from "../services/Admin/adminAnalyticsService";

const AdminAnalyticsContext = createContext(null);

export function AdminAnalyticsProvider({ children }) {
  const [dateFilter, setDateFilterState] = useState("Last 7 Days");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  // Endpoint raw states
  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [trafficData, setTrafficData] = useState(null);
  const [customerMetrics, setCustomerMetrics] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [customerAcquisition, setCustomerAcquisition] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(window.__analyticsCtxToast);
    window.__analyticsCtxToast = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * Main function to fetch all 8 analytics endpoints simultaneously.
   * Adheres strictly to the requirement:
   *   - Uses .then(), .catch(), .finally() methods
   *   - Evaluates startDate and endDate query params
   */
  const loadAnalytics = useCallback((presetFilter) => {
    const activeFilter = presetFilter || dateFilter;
    const { startDate, endDate } = convertDateFilterToRange(activeFilter);

    // Prevent calling if end date is before start date
    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be before start date.");
      showToast("End date cannot be before start date.");
      return;
    }

    setLoading(true);
    setError(null);

    const params = { startDate, endDate };

    const overviewPromise = adminAnalyticsService.getOverview(params);
    const revenuePromise = adminAnalyticsService.getRevenue(params);
    const categoryPromise = adminAnalyticsService.getSalesByCategory(params);
    const trafficPromise = adminAnalyticsService.getTraffic(params);
    const customerMetricsPromise = adminAnalyticsService.getCustomerMetrics(params);
    const topProductsPromise = adminAnalyticsService.getTopProducts(params);
    const customerAcquisitionPromise = adminAnalyticsService.getCustomerAcquisition(params);
    const recentOrdersPromise = adminAnalyticsService.getRecentOrders(params);

    Promise.allSettled([
      overviewPromise,
      revenuePromise,
      categoryPromise,
      trafficPromise,
      customerMetricsPromise,
      topProductsPromise,
      customerAcquisitionPromise,
      recentOrdersPromise,
    ])
      .then(
        ([
          overviewResult,
          revenueResult,
          categoryResult,
          trafficResult,
          metricsResult,
          topProductsResult,
          acquisitionResult,
          recentOrdersResult,
        ]) => {
          const allResults = [
            overviewResult,
            revenueResult,
            categoryResult,
            trafficResult,
            metricsResult,
            topProductsResult,
            acquisitionResult,
            recentOrdersResult,
          ];

          // Check for auth errors across results
          const authError = allResults.find(
            (r) => r.status === "rejected" && (r.reason?.status === 401 || r.reason?.status === 403)
          );
          if (authError?.reason?.status === 401) {
            window.location.href = "/login";
            return;
          }
          if (authError?.reason?.status === 403) {
            setError("Admin access required. Please log in with an administrator account.");
            showToast("Admin access required.");
          }

          // 1. Overview (Top 5 KPIs)
          if (overviewResult.status === "fulfilled") {
            setOverview(overviewResult.value || null);
          }

          // 2. Revenue time series (daily array)
          if (revenueResult.status === "fulfilled") {
            setRevenueData(Array.isArray(revenueResult.value) ? revenueResult.value : []);
          }

          // 3. Sales by category
          if (categoryResult.status === "fulfilled") {
            setCategoryData(Array.isArray(categoryResult.value) ? categoryResult.value : []);
          }

          // 4. Traffic metrics
          if (trafficResult.status === "fulfilled") {
            setTrafficData(trafficResult.value || null);
          }

          // 5. Customer metrics (Second KPI row)
          if (metricsResult.status === "fulfilled") {
            setCustomerMetrics(metricsResult.value || null);
          }

          // 6. Top Selling Products
          if (topProductsResult.status === "fulfilled") {
            setTopProducts(Array.isArray(topProductsResult.value) ? topProductsResult.value : []);
          }

          // 7. Customer Acquisition (new vs returning)
          if (acquisitionResult.status === "fulfilled") {
            setCustomerAcquisition(acquisitionResult.value || null);
          }

          // 8. Recent Orders
          if (recentOrdersResult.status === "fulfilled") {
            setRecentOrders(Array.isArray(recentOrdersResult.value) ? recentOrdersResult.value : []);
          }
        }
      )
      .catch((err) => {
        console.error("[AdminAnalyticsContext] Error loading analytics:", err);
        setError(err?.message || "Failed to load analytics data from server.");
        showToast(err?.message || "Failed to load analytics data.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [dateFilter, showToast]);

  // Initial load and reload when date filter changes
  useEffect(() => {
    loadAnalytics(dateFilter);
  }, [dateFilter, loadAnalytics]);

  const setDateFilter = useCallback((newFilter) => {
    setDateFilterState(newFilter);
  }, []);

  const refreshAnalytics = useCallback(() => {
    loadAnalytics(dateFilter);
  }, [dateFilter, loadAnalytics]);

  // ============================================================================
  // DERIVED COMPUTED VALUES
  // ============================================================================

  // First row of 5 KPI cards
  const topKpis = useMemo(() => {
    return mapOverviewToKpis(overview || {}, "vs last period");
  }, [overview]);

  // Second row of 5 KPI cards
  const secondaryKpis = useMemo(() => {
    return mapCustomerMetricsToKpis(customerMetrics || {}, "in selected period");
  }, [customerMetrics]);

  // Sales by Category mapped for DonutOverviewCard
  const salesByCategory = useMemo(() => {
    return mapSalesByCategory(categoryData);
  }, [categoryData]);

  // Traffic Overview mapped for DonutOverviewCard
  const trafficOverview = useMemo(() => {
    if (!trafficData) {
      return { items: [], totalSessions: "0" };
    }
    const total = trafficData.totalSessions || 0;
    if (total === 0) {
      return { items: [], totalSessions: "0" };
    }
    const sources = [
      { label: "Direct", value: trafficData.direct ?? 0, color: "#0056c3" },
      { label: "Organic Search", value: trafficData.organicSearch ?? 0, color: "#16a34a" },
      { label: "Social Media", value: trafficData.socialMedia ?? 0, color: "#7d4ff2" },
      { label: "Referral", value: trafficData.referral ?? 0, color: "#fd661d" },
      { label: "Other", value: trafficData.other ?? 0, color: "#10172f" },
    ];
    const items = sources.map((s) => ({
      label: s.label,
      percent: `${((s.value / total) * 100).toFixed(1)}%`,
      value: s.value.toLocaleString("en-IN"),
      color: s.color,
    }));
    return { items, totalSessions: total.toLocaleString("en-IN") };
  }, [trafficData]);

  // Customer Acquisition Bars for the 2-color bar chart
  const customerAcquisitionBars = useMemo(() => {
    if (!customerAcquisition) return [];
    const newCount = customerAcquisition.newCustomers || 0;
    const retCount = customerAcquisition.returningCustomers || 0;
    if (newCount === 0 && retCount === 0) return [];

    // Scale to max height of 140px
    const maxVal = Math.max(newCount, retCount, 1);
    const blueHeight = Math.max(Math.round((newCount / maxVal) * 140), 8);
    const greenHeight = Math.max(Math.round((retCount / maxVal) * 140), 8);

    return [
      ["Current Range", blueHeight, greenHeight, newCount, retCount],
    ];
  }, [customerAcquisition]);

  // Top products mapped with fallback emoji icons
  const mappedTopProducts = useMemo(() => {
    const defaultIcons = ["👜", "👔", "🏺", "🎧", "🧴", "⌚", "👟", "📱", "👓", "🎒"];
    return topProducts.map((p, idx) => ({
      id: p.productId || idx + 1,
      name: p.productName || "Product",
      sold: p.unitsSold || 0,
      revenue: p.revenue || 0,
      icon: defaultIcons[idx % defaultIcons.length],
    }));
  }, [topProducts]);

  // Recent orders mapped with display statuses
  const mappedRecentOrders = useMemo(() => {
    return recentOrders.map((o) => ({
      id: `#AMH${o.orderId || ""}`,
      customer: o.customerName || o.customerEmail || "Customer",
      amount: o.amount || 0,
      status: formatOrderStatus(o.status),
      orderDate: o.orderDate,
    }));
  }, [recentOrders]);

  // Client-side CSV export
  const exportReport = useCallback(() => {
    const csvRows = [
      ["Metric", "Value", "Trend", "Comparison"],
      ...topKpis.map(([m, val, chg, p]) => [m, val, chg, p]),
      ...secondaryKpis.map(([m, val, chg, p]) => [m, val, chg, p]),
      [],
      ["Top Selling Products", "Units Sold", "Revenue (INR)"],
      ...mappedTopProducts.map((p) => [p.name, p.sold, p.revenue]),
      [],
      ["Sales by Category", "Percentage", "Revenue (INR)"],
      ...salesByCategory.items.map((c) => [c.label, c.percent, c.rawRevenue || c.value]),
      [],
      ["Recent Orders", "Customer", "Amount (INR)", "Status"],
      ...mappedRecentOrders.map((o) => [o.id, o.customer, o.amount, o.status]),
    ];

    const csv = csvRows
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `amihive-analytics-${dateFilter.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showToast("Analytics report exported successfully.");
  }, [topKpis, secondaryKpis, mappedTopProducts, salesByCategory, mappedRecentOrders, dateFilter, showToast]);

  const value = {
    dateFilter,
    setDateFilter,
    loading,
    error,
    toast,
    showToast,
    refreshAnalytics,
    overview,
    revenueData,
    categoryData,
    trafficData,
    customerMetrics,
    topProducts: mappedTopProducts,
    customerAcquisition,
    customerAcquisitionBars,
    recentOrders: mappedRecentOrders,
    topKpis,
    secondaryKpis,
    salesByCategory,
    trafficOverview,
    exportReport,
  };

  return (
    <AdminAnalyticsContext.Provider value={value}>
      {children}
    </AdminAnalyticsContext.Provider>
  );
}

export function useAdminAnalytics() {
  const context = useContext(AdminAnalyticsContext);
  if (!context) {
    throw new Error(
      "useAdminAnalytics must be used within an AdminAnalyticsProvider"
    );
  }
  return context;
}

export default AdminAnalyticsContext;
