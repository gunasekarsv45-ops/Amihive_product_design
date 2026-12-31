import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import adminDashboardService from "../services/Admin/adminDashboardService";
import {
  getPresetRange,
  parseDateRangeValue,
  parseDisplayDate,
  detectPreset,
  formatRangeLabel,
  toIsoDate,
} from "../utils/dateRange";
import {
  FiTrendingUp,
  FiShoppingBag,
  FiUsers,
  FiCreditCard,
  FiClock,
  FiBox,
} from "react-icons/fi";

const AdminDashboardContext = createContext(null);

// ============================================================================
// HELPER FUNCTIONS (Formatting, Dates, Grouping)
// ============================================================================

export const formatRupees = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "₹0";
  const num = Number(val);
  return `₹${num.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  })}`;
};

export const formatShortDate = (isoStr) => {
  if (!isoStr) return "";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(isoStr);
  }
};

export const formatDateTime = (isoStr) => {
  if (!isoStr) return "";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    const datePart = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart} · ${timePart}`;
  } catch {
    return String(isoStr);
  }
};

const formatStatusText = (status) => {
  if (!status) return "";
  const s = String(status).toUpperCase();
  switch (s) {
    case "PENDING":
      return "Pending";
    case "PLACED":
      return "Placed";
    case "PROCESSING":
      return "Processing";
    case "PACKED":
      return "Packed";
    case "SHIPPED":
      return "Shipped";
    case "OUT_FOR_DELIVERY":
      return "Out for Delivery";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
    case "CANCELED":
      return "Cancelled";
    case "RETURNED":
      return "Returned";
    case "FAILED":
      return "Failed";
    case "PAID":
      return "Paid";
    case "REFUNDED":
      return "Refunded";
    default:
      return s.charAt(0) + s.slice(1).toLowerCase();
  }
};

/**
 * Calculates startDate and endDate (YYYY-MM-DD) for a named range
 * (Today, Yesterday, Last 7 Days, Last 30 Days, This Week, Last Week, This Month, This Year).
 * Unknown names fall back to "Last 7 Days".
 */
export const computeDateRange = (rangeLabel) => {
  let name = rangeLabel;
  let [start, end] = getPresetRange(name);
  if (!start || !end) {
    name = "Last 7 Days";
    [start, end] = getPresetRange(name);
  }
  return {
    startDate: toIsoDate(start),
    endDate: toIsoDate(end),
    label: formatRangeLabel(start, end),
    range: name,
  };
};

/**
 * Calculates equal-length previous period for comparison.
 */
export const computePreviousPeriod = (startDateStr, endDateStr) => {
  const start = parseDisplayDate(startDateStr);
  const end = parseDisplayDate(endDateStr);
  if (!start || !end) {
    return { prevStartDate: startDateStr, prevEndDate: endDateStr };
  }
  const days = Math.round((end.getTime() - start.getTime()) / 86400000);
  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - days);
  return {
    prevStartDate: toIsoDate(prevStart),
    prevEndDate: toIsoDate(prevEnd),
  };
};

const buildFilter = (start, end, presetName) => ({
  range: presetName || "Custom Range",
  label: formatRangeLabel(start, end),
  startDate: toIsoDate(start),
  endDate: toIsoDate(end),
});

/**
 * Turns anything the date picker / chart dropdown can send into a full filter:
 *   "Today" | "Dec 1, 2026 – Dec 4, 2026" | "All Time" | { range: "This Month" } | { startDate, endDate }
 * plus the optional meta { startDate, endDate, preset } emitted by MasterDatePicker.
 * "All Time" / unreadable values reset to Last 7 Days.
 */
const resolveDateFilter = (input, meta) => {
  if (meta && meta.startDate && meta.endDate) {
    const s = parseDisplayDate(meta.startDate);
    const e = parseDisplayDate(meta.endDate);
    if (s && e) {
      return buildFilter(s, e, meta.preset || detectPreset(s, e));
    }
  }

  let text = input;

  if (input && typeof input === "object") {
    const fromLabel = parseDateRangeValue(input.label);
    const fromRange = parseDateRangeValue(input.range);
    const parsedObj = fromLabel || fromRange;
    if (parsedObj) {
      return buildFilter(parsedObj.startDate, parsedObj.endDate, parsedObj.preset);
    }
    if (input.startDate && input.endDate) {
      const s = parseDisplayDate(input.startDate);
      const e = parseDisplayDate(input.endDate);
      if (s && e) return buildFilter(s, e, detectPreset(s, e));
    }
    text = "";
  }

  const parsed = parseDateRangeValue(typeof text === "string" ? text : "");
  if (parsed) {
    return buildFilter(parsed.startDate, parsed.endDate, parsed.preset);
  }

  return computeDateRange("Last 7 Days");
};

// "vs previous <x>" wording
const periodName = (range) => {
  if (!range || range === "Custom Range") return "period";
  if (range === "Today" || range === "Yesterday") return "day";
  return range;
};

// Colors for category sales donut
const CATEGORY_PALETTE = [
  "#0056c3",
  "#fd661d",
  "#7d4ff2",
  "#16a34a",
  "#10172f",
  "#06b6d4",
  "#ec4899",
];

// Color classes for payment methods
const PAYMENT_COLOR_CLASSES = ["blue", "purple", "teal", "orange", "green"];

// ============================================================================
// CONTEXT PROVIDER COMPONENT
// ============================================================================

export function AdminDashboardProvider({ children }) {
  const navigate = useNavigate();

  // Loading & Error states
  const [loading, setLoading] = useState(true);
  const [dateLoading, setDateLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [toast, setToast] = useState(null);

  // Active Date Filter (Defaults to "Last 7 Days")
  const [dateFilter, setDateFilter] = useState(() => computeDateRange("Last 7 Days"));

  // Always holds the latest filter so async callbacks never read a stale one,
  // and so changing the date does NOT recreate loadFullDashboard (which used to
  // trigger a second full reload + skeleton flash that unmounted the picker).
  const dateFilterRef = useRef(dateFilter);
  const dateRequestRef = useRef(0);

  // Raw API Data Stores
  const [overviewData, setOverviewData] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [categorySalesData, setCategorySalesData] = useState([]);
  const [inventoryKpis, setInventoryKpis] = useState(null);
  const [lowStockData, setLowStockData] = useState([]);
  const [bannersData, setBannersData] = useState([]);
  const [recentOrdersData, setRecentOrdersData] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [allOrdersData, setAllOrdersData] = useState([]);
  const [paymentsData, setPaymentsData] = useState([]);
  const [storeHealth, setStoreHealth] = useState(null);

  // Notifications State (Top bar bell)
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState([]);

  // ==========================================================================
  // API LOAD (FULL LOAD ON MOUNT / MANUAL RELOAD) using .then(), .catch(), .finally()
  // ==========================================================================
  const loadFullDashboard = useCallback(() => {
    setLoading(true);
    setAuthError(null);

    const { startDate, endDate } = dateFilterRef.current;
    let authProblem = false;

    // Every endpoint is safely caught so one failure does not break the entire dashboard
    Promise.all([
      adminDashboardService.getOverview(startDate, endDate).catch((err) => {
        if (err?.status === 401 || err?.status === 403) authProblem = true;
        return null;
      }),
      adminDashboardService.getRevenue(startDate, endDate).catch((err) => {
        if (err?.status === 401 || err?.status === 403) authProblem = true;
        return [];
      }),
      adminDashboardService.getSalesByCategory(startDate, endDate).catch((err) => {
        if (err?.status === 401 || err?.status === 403) authProblem = true;
        return [];
      }),
      adminDashboardService.getInventoryKpis().catch(() => null),
      adminDashboardService.getLowStock().catch(() => []),
      adminDashboardService.getBanners().catch(() => []),
      adminDashboardService.getRecentOrders(startDate, endDate).catch(() => []),
      adminDashboardService.getOrderCount().catch(() => 0),
      adminDashboardService.getAllOrders().catch(() => []),
      adminDashboardService.getPayments().catch(() => []),
      adminDashboardService.getStoreHealth().catch(() => null),
      adminDashboardService.getUnreadNotificationsCount().catch(() => 0),
      adminDashboardService.getUnreadNotifications().catch(() => []),
    ])
      .then(
        ([
          overviewRes,
          revenueRes,
          categoryRes,
          invKpisRes,
          lowStockRes,
          bannersRes,
          recentOrdersRes,
          orderCountRes,
          allOrdersRes,
          paymentsRes,
          healthRes,
          notifCountRes,
          notifsRes,
        ]) => {
          if (authProblem) {
            setAuthError("Session expired or admin permissions required. Please check your credentials.");
          }
          setOverviewData(overviewRes || null);
          setRevenueData(Array.isArray(revenueRes) ? revenueRes : []);
          setCategorySalesData(Array.isArray(categoryRes) ? categoryRes : []);
          setInventoryKpis(invKpisRes || null);
          setLowStockData(Array.isArray(lowStockRes) ? lowStockRes : []);
          setBannersData(Array.isArray(bannersRes) ? bannersRes : []);
          setRecentOrdersData(Array.isArray(recentOrdersRes) ? recentOrdersRes : []);
          setOrderCount(typeof orderCountRes === "number" ? orderCountRes : 0);
          setAllOrdersData(Array.isArray(allOrdersRes) ? allOrdersRes : []);
          setPaymentsData(Array.isArray(paymentsRes) ? paymentsRes : []);
          setStoreHealth(healthRes || null);
          setUnreadNotificationsCount(typeof notifCountRes === "number" ? notifCountRes : 0);
          setUnreadNotifications(Array.isArray(notifsRes) ? notifsRes : []);
        }
      )
      .catch((err) => {
        setAuthError(err?.message || "Failed to load dashboard data. Showing current values.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Initial mount trigger (runs once)
  useEffect(() => {
    loadFullDashboard();
  }, [loadFullDashboard]);

  // ==========================================================================
  // RELOAD DATE-BASED SECTIONS ONLY (when the date filter changes)
  // ==========================================================================
  const handleDateFilterChange = useCallback((newFilter, meta) => {
    const resolved = resolveDateFilter(newFilter, meta);

    // Date validation: prevent endDate before startDate
    if (resolved.startDate && resolved.endDate && resolved.endDate < resolved.startDate) {
      setToast({
        title: "Invalid Date Range",
        message: "End date cannot be before start date.",
      });
      window.setTimeout(() => setToast(null), 3000);
      return;
    }

    // Same dates as already shown -> nothing to reload (only refresh the caption)
    const current = dateFilterRef.current;
    if (current.startDate === resolved.startDate && current.endDate === resolved.endDate) {
      if (current.range !== resolved.range || current.label !== resolved.label) {
        dateFilterRef.current = resolved;
        setDateFilter(resolved);
      }
      return;
    }

    dateFilterRef.current = resolved;
    setDateFilter(resolved);
    setDateLoading(true);

    const { startDate, endDate } = resolved;
    const requestId = ++dateRequestRef.current;
    let failed = false;
    const safe = (promise, fallback) =>
      promise.catch(() => {
        failed = true;
        return fallback;
      });

    Promise.all([
      safe(adminDashboardService.getOverview(startDate, endDate), null),
      safe(adminDashboardService.getRevenue(startDate, endDate), []),
      safe(adminDashboardService.getSalesByCategory(startDate, endDate), []),
      safe(adminDashboardService.getRecentOrders(startDate, endDate), []),
    ])
      .then(([overviewRes, revenueRes, categoryRes, recentRes]) => {
        // A newer date selection already started -> ignore this stale response
        if (requestId !== dateRequestRef.current) return;

        setOverviewData(overviewRes || null);
        setRevenueData(Array.isArray(revenueRes) ? revenueRes : []);
        setCategorySalesData(Array.isArray(categoryRes) ? categoryRes : []);
        setRecentOrdersData(Array.isArray(recentRes) ? recentRes : []);

        if (failed) {
          setToast({
            title: "Could not load all data",
            message: "Some sections failed to load for the selected dates. Please try again.",
          });
          window.setTimeout(() => setToast(null), 3000);
        }
      })
      .catch((err) => {
        console.warn("Date filter error:", err);
      })
      .finally(() => {
        if (requestId === dateRequestRef.current) {
          setDateLoading(false);
        }
      });
  }, []);

  // ==========================================================================
  // UPDATE ORDER STATUS using .then(), .catch(), .finally()
  // ==========================================================================
  const updateOrderStatus = useCallback(({ ids, status, tracking, note, notify }) => {
    if (!ids || ids.length === 0) return;

    const formattedStatus = String(status).toUpperCase().replace(/\s+/g, "_");
    const payload = {
      status: formattedStatus,
      note: note || undefined,
      notify: Boolean(notify),
    };

    if (
      (formattedStatus === "SHIPPED" || formattedStatus === "OUT_FOR_DELIVERY") &&
      tracking
    ) {
      payload.tracking = tracking;
    }

    // Execute PUT requests per order via Promise.allSettled
    const promises = ids.map((id) =>
      adminDashboardService.updateOrderStatus(id, payload)
    );

    Promise.allSettled(promises)
      .then((results) => {
        const successCount = results.filter((r) => r.status === "fulfilled").length;
        const failureCount = results.length - successCount;

        if (failureCount === 0) {
          setToast({
            title:
              ids.length === 1
                ? `${ids[0]} updated to ${formatStatusText(status)}`
                : `${ids.length} orders updated successfully`,
            message: notify
              ? "Customer notification sent."
              : "Order status saved.",
          });
        } else {
          setToast({
            title: `${successCount} updated, ${failureCount} failed`,
            message: "Some order statuses could not be updated.",
          });
        }

        window.setTimeout(() => setToast(null), 3000);

        // Reload recent orders, store health & overview for the CURRENT filter
        const { startDate, endDate } = dateFilterRef.current;
        return Promise.all([
          adminDashboardService.getRecentOrders(startDate, endDate).catch(() => []),
          adminDashboardService.getStoreHealth().catch(() => null),
          adminDashboardService.getOverview(startDate, endDate).catch(() => null),
        ]);
      })
      .then(([recentRes, healthRes, overviewRes]) => {
        if (recentRes) setRecentOrdersData(recentRes);
        if (healthRes) setStoreHealth(healthRes);
        if (overviewRes) setOverviewData(overviewRes);
      })
      .catch((err) => {
        setToast({
          title: "Update Failed",
          message: err?.message || "Could not update order status.",
        });
        window.setTimeout(() => setToast(null), 3000);
      });
  }, []);

  // ==========================================================================
  // NOTIFICATIONS READ-ALL using .then(), .catch(), .finally()
  // ==========================================================================
  const markNotificationsAsRead = useCallback(() => {
    adminDashboardService
      .markAllNotificationsRead()
      .then(() => {
        setUnreadNotificationsCount(0);
        setUnreadNotifications([]);
      })
      .catch(() => {
        // Fallback: clear in frontend
        setUnreadNotificationsCount(0);
        setUnreadNotifications([]);
      });
  }, []);

  // ==========================================================================
  // COMPUTED PROPS: 6 KPI CARDS (Part 2)
  // ==========================================================================
  const kpiItems = useMemo(() => {
    const o = overviewData || {};
    const rangeCaption =
      dateFilter.range === "Custom Range"
        ? dateFilter.label
        : dateFilter.range || "vs previous period";

    const formatTrend = (v) => {
      if (v === null || v === undefined) return "+0.0%";
      const num = Number(v);
      if (isNaN(num)) return "+0.0%";
      return (num >= 0 ? "+" : "") + num.toFixed(1) + "%";
    };

    const pendingOrdersCount = Number(storeHealth?.pendingOrders ?? 0);
    const lowStockCount = Number(inventoryKpis?.lowStock ?? lowStockData.length ?? 0);

    return [
      [
        "Total Revenue",
        formatRupees(o.totalRevenue),
        formatTrend(o.revenueChange),
        rangeCaption,
        "success",
        FiTrendingUp,
      ],
      [
        "Orders",
        (o.totalOrders || 0).toLocaleString("en-IN"),
        formatTrend(o.ordersChange),
        rangeCaption,
        "action",
        FiShoppingBag,
      ],
      [
        "Customers",
        (o.totalCustomers || 0).toLocaleString("en-IN"),
        formatTrend(o.customersChange),
        rangeCaption,
        "purple",
        FiUsers,
      ],
      [
        "Avg. Order Value",
        formatRupees(o.averageOrderValue),
        formatTrend(o.averageOrderValueChange),
        rangeCaption,
        "trust",
        FiCreditCard,
      ],
      [
        "Pending Orders",
        pendingOrdersCount.toLocaleString("en-IN"),
        pendingOrdersCount > 0 ? "Requires fulfillment" : "Queue clear",
        "",
        "warning",
        FiClock,
      ],
      [
        "Low Stock Items",
        lowStockCount.toLocaleString("en-IN"),
        lowStockCount > 0 ? "Need attention" : "Stock healthy",
        "",
        "danger",
        FiBox,
      ],
    ];
  }, [overviewData, storeHealth, inventoryKpis, lowStockData.length, dateFilter.range, dateFilter.label]);

  // ==========================================================================
  // COMPUTED PROPS: REVENUE CHART (Part 3)
  // ==========================================================================
  const revenueChartProps = useMemo(() => {
    const rows = Array.isArray(revenueData) ? revenueData : [];

    // Group by month if duration > 31 days
    let processedRows = rows;
    if (rows.length > 31) {
      const monthMap = new Map();
      rows.forEach((r) => {
        const mKey = r.date ? r.date.slice(0, 7) : "Unknown";
        if (!monthMap.has(mKey)) {
          monthMap.set(mKey, { date: mKey, revenue: 0, orders: 0 });
        }
        const acc = monthMap.get(mKey);
        acc.revenue += Number(r.revenue || 0);
        acc.orders += Number(r.orders || 0);
      });
      processedRows = Array.from(monthMap.values());
    }

    const revenues = processedRows.map((r) => Number(r.revenue || 0));
    const orders = processedRows.map((r) => Number(r.orders || 0));

    const labels = processedRows.map((r) => {
      if (!r.date) return "";
      try {
        const parts = r.date.split("-");
        if (parts.length === 2) {
          // Month format YYYY-MM
          const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
          return d.toLocaleDateString("en-US", { month: "short" });
        }
        const d = parseDisplayDate(r.date) || new Date(r.date);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      } catch {
        return r.date;
      }
    });

    const o = overviewData || {};
    const trendStr =
      o.revenueChange !== undefined && o.revenueChange !== null
        ? `${Number(o.revenueChange) >= 0 ? "+" : ""}${Number(o.revenueChange).toFixed(1)}%`
        : null;

    return {
      revenue: revenues,
      orders: orders,
      totalRevenue: formatRupees(o.totalRevenue),
      trend: trendStr,
      periodSubtitle: `vs previous ${periodName(dateFilter.range)}`,
      labels: labels,
    };
  }, [revenueData, overviewData, dateFilter.range]);

  // ==========================================================================
  // COMPUTED PROPS: SALES BY CATEGORY (Part 4)
  // ==========================================================================
  const salesCategoryProps = useMemo(() => {
    const rows = Array.isArray(categorySalesData) ? categorySalesData : [];
    if (rows.length === 0) {
      return { items: [], totalSales: "₹0" };
    }

    // Top 4 + Others
    const top4 = rows.slice(0, 4);
    const rest = rows.slice(4);

    const items = top4.map((row, idx) => ({
      label: row.category || row.categoryName || "Uncategorized",
      value: formatRupees(row.revenue),
      percent: `${Number(row.percentage || 0).toFixed(1)}%`,
      color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
    }));

    if (rest.length > 0) {
      const restRevenue = rest.reduce((acc, r) => acc + Number(r.revenue || 0), 0);
      const restPercent = rest.reduce((acc, r) => acc + Number(r.percentage || 0), 0);
      items.push({
        label: "Others",
        value: formatRupees(restRevenue),
        percent: `${restPercent.toFixed(1)}%`,
        color: CATEGORY_PALETTE[4],
      });
    }

    const totalCatRevenue = rows.reduce((acc, r) => acc + Number(r.revenue || 0), 0);

    return {
      items,
      totalSales: formatRupees(totalCatRevenue),
    };
  }, [categorySalesData]);

  // ==========================================================================
  // COMPUTED PROPS: PAYMENTS SUMMARY & TRANSACTIONS (Part 5)
  // ==========================================================================
  const { paymentsSummaryProps, recentTransactions } = useMemo(() => {
    const list = Array.isArray(paymentsData) ? paymentsData : [];

    // Recent Transactions: Top 8 rows
    const first8 = list.slice(0, 8).map((p) => {
      const isRefund = p.status === "REFUNDED";
      const isPending = p.status === "PENDING";
      const isFailed = p.status === "FAILED";

      const orderTitle = isRefund
        ? `Refund - Order #${p.orderId || p.id}`
        : `Order #${p.orderId || p.id}`;

      const dateText = formatDateTime(isRefund ? p.refundedAt || p.createdAt : p.createdAt);

      let valText = `+ ${formatRupees(p.amount)}`;
      if (isRefund) {
        valText = `- ${formatRupees(p.refundAmount || p.amount)}`;
      } else if (isFailed) {
        valText = formatRupees(p.amount);
      }

      let statusDisplay = "Success";
      let statusType = "success";
      if (isPending) {
        statusDisplay = "Pending";
        statusType = "pending";
      } else if (isRefund) {
        statusDisplay = "Refunded";
        statusType = "refunded";
      } else if (isFailed) {
        statusDisplay = "Failed";
        statusType = "danger";
      }

      return [orderTitle, dateText, valText, statusDisplay, statusType];
    });

    // Payments Summary Calculation based on Date Filter
    const { startDate, endDate } = dateFilter;
    const { prevStartDate, prevEndDate } = computePreviousPeriod(startDate, endDate);

    const isInRange = (dateStr, start, end) => {
      if (!dateStr) return false;
      const d = dateStr.slice(0, 10);
      return d >= start && d <= end;
    };

    const currentSuccessful = list.filter(
      (p) =>
        p.status === "SUCCESS" &&
        isInRange(p.paidAt || p.createdAt, startDate, endDate)
    );

    const previousSuccessful = list.filter(
      (p) =>
        p.status === "SUCCESS" &&
        isInRange(p.paidAt || p.createdAt, prevStartDate, prevEndDate)
    );

    const currentTotal = currentSuccessful.reduce(
      (acc, p) => acc + (Number(p.amount || 0) - Number(p.refundAmount || 0)),
      0
    );

    const previousTotal = previousSuccessful.reduce(
      (acc, p) => acc + (Number(p.amount || 0) - Number(p.refundAmount || 0)),
      0
    );

    let trendStr = null;
    if (previousTotal > 0) {
      const diff = ((currentTotal - previousTotal) / previousTotal) * 100;
      trendStr = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`;
    } else if (currentTotal > 0) {
      trendStr = "+100.0%";
    }

    // Method breakdown (Top 5 methods)
    const methodTotals = new Map();
    currentSuccessful.forEach((p) => {
      const m = p.paymentMethod || "Other";
      const amt = Number(p.amount || 0) - Number(p.refundAmount || 0);
      methodTotals.set(m, (methodTotals.get(m) || 0) + amt);
    });

    const methodArray = Array.from(methodTotals.entries()).map(([name, amount]) => ({
      name,
      amount,
    }));
    methodArray.sort((a, b) => b.amount - a.amount);

    const topMethods = methodArray.slice(0, 4);
    const otherMethods = methodArray.slice(4);

    const methodBars = topMethods.map((m, idx) => {
      const pct = currentTotal > 0 ? (m.amount / currentTotal) * 100 : 0;
      return [
        m.name,
        formatRupees(m.amount),
        `${pct.toFixed(0)}%`,
        Math.min(100, Math.round(pct)),
        PAYMENT_COLOR_CLASSES[idx % PAYMENT_COLOR_CLASSES.length],
      ];
    });

    if (otherMethods.length > 0) {
      const otherAmt = otherMethods.reduce((acc, m) => acc + m.amount, 0);
      const otherPct = currentTotal > 0 ? (otherAmt / currentTotal) * 100 : 0;
      methodBars.push([
        "Other Methods",
        formatRupees(otherAmt),
        `${otherPct.toFixed(0)}%`,
        Math.min(100, Math.round(otherPct)),
        PAYMENT_COLOR_CLASSES[4],
      ]);
    }

    return {
      paymentsSummaryProps: {
        total: formatRupees(currentTotal),
        trend: trendStr,
        periodSubtitle: `vs previous ${periodName(dateFilter.range)}`,
        data: methodBars,
      },
      recentTransactions: first8,
    };
  }, [paymentsData, dateFilter]);

  // ==========================================================================
  // COMPUTED PROPS: ACTIVE BANNERS (Part 6)
  // ==========================================================================
  const activeBanners = useMemo(() => {
    const list = Array.isArray(bannersData) ? bannersData : [];
    const todayStr = toIsoDate(new Date());

    return list
      .filter((b) => {
        const isStatusActive = String(b.status || "").toUpperCase() === "ACTIVE";
        const notExpired = !b.endDate || b.endDate >= todayStr;
        return isStatusActive && notExpired;
      })
      .map((b) => ({
        id: b.id,
        rawId: b.id,
        title: b.title,
        name: b.title || b.name,
        imageUrl: b.imageUrl ? adminDashboardService.resolveImageUrl(b.imageUrl) : "",
        rawImageUrl: b.imageUrl || "",
        image: b.imageUrl || b.img || "",
        img: adminDashboardService.resolveImageUrl(b.imageUrl || b.img),
        customPreview: b.customPreview || null,
        tag: b.campaign || "FEATURED",
        subtitle: b.subtitle || "",
        campaign: b.campaign || "",
        ctaText: b.ctaText || "Shop Now",
        placement: b.placement || "Hero Banner",
        device: b.device || "All",
        date: b.endDate ? `Till ${formatShortDate(b.endDate)}` : "Active",
        status: "Active",
        ctr: b.clickRate || b.ctr || null,
        linkUrl: b.linkUrl || null,
      }));
  }, [bannersData]);

  // ==========================================================================
  // COMPUTED PROPS: LOW STOCK (Part 7)
  // ==========================================================================
  const lowStockItems = useMemo(() => {
    const list = Array.isArray(lowStockData) ? [...lowStockData] : [];
    // Sort ascending by available so lowest stock is on top
    list.sort((a, b) => Number(a.available ?? 0) - Number(b.available ?? 0));
    return list;
  }, [lowStockData]);

  // ==========================================================================
  // COMPUTED PROPS: RECENT ORDERS (Part 8)
  // ==========================================================================
  const recentOrders = useMemo(() => {
    const recent = Array.isArray(recentOrdersData) ? recentOrdersData : [];
    const all = Array.isArray(allOrdersData) ? allOrdersData : [];
    const allOrdersMap = new Map(all.map((o) => [o.id, o]));

    return recent.map((r) => {
      const enriched = allOrdersMap.get(r.orderId);
      const itemsText = enriched?.items
        ? `${enriched.items.length} ${enriched.items.length === 1 ? "item" : "items"}`
        : enriched?.totalItems
        ? `${enriched.totalItems} items`
        : "—";

      const paymentText = enriched?.paymentStatus
        ? formatStatusText(enriched.paymentStatus)
        : "Paid";

      const shippingText = enriched?.shippingMethod
        ? formatStatusText(enriched.shippingMethod)
        : "Standard";

      return {
        id: `#${r.orderId}`,
        numericId: r.orderId,
        date: formatShortDate(r.orderDate),
        customer: r.customerName || "Customer",
        email: r.customerEmail || "",
        items: itemsText,
        total: formatRupees(r.amount),
        payment: paymentText,
        status: formatStatusText(r.status),
        shipping: shippingText,
        tracking: enriched?.trackingNumber || "",
      };
    });
  }, [recentOrdersData, allOrdersData]);

  const value = {
    loading,
    dateLoading,
    authError,
    toast,
    setToast,
    dateFilter,
    changeDateFilter: handleDateFilterChange,
    reloadDashboard: loadFullDashboard,
    updateOrderStatus,

    // Component Prop Packages
    kpiItems,
    revenueChartProps,
    salesCategoryProps,
    paymentsSummaryProps,
    recentTransactions,
    activeBanners,
    lowStockItems,
    recentOrders,
    orderTotalCount: orderCount,

    // Store Health & Notifications
    storeHealth,
    unreadNotificationsCount,
    unreadNotifications,
    markNotificationsAsRead,
  };

  return (
    <AdminDashboardContext.Provider value={value}>
      {children}
    </AdminDashboardContext.Provider>
  );
}

export function useAdminDashboard() {
  return useContext(AdminDashboardContext);
}

export default AdminDashboardContext;