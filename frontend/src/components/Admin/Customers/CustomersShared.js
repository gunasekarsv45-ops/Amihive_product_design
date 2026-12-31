import { FiUsers, FiUserCheck, FiUserPlus, FiAlertCircle } from "react-icons/fi";

// Zeroed initial state - all mock / dummy records removed
export const initialCustomers = [];

export const allRecentSignups = [];

// Clean baseline customer tabs
export const CUSTOMER_TABS = [
  ["All Customers", 0],
  ["New", 0],
  ["Repeat", 0],
  ["VIP", 0],
  ["Inactive", 0],
];

export const SEGMENT_OPTIONS = ["All Segments", "New", "Repeat", "VIP", "Inactive"];
export const STATUS_OPTIONS = ["All Statuses", "Active", "Inactive"];
export const MODAL_SEGMENT_OPTIONS = ["VIP", "Repeat", "New", "Inactive"];
export const MODAL_STATUS_OPTIONS = ["Active", "Inactive"];

export const defaultCustomerKpis = [
  ["Total Customers", "0", null, null, "purple", FiUsers],
  ["Active Customers", "0", null, null, "green", FiUserCheck],
  ["New Customers", "0", null, null, "blue", FiUserPlus],
  ["Avg. Customer Spend", "₹0", null, null, "orange", FiUsers],
  ["Support Tickets", "0", null, null, "red", FiAlertCircle],
];

/**
 * Computes dynamic customer KPI cards from either:
 * 1. Backend CustomerKpiResponse DTO
 * 2. Client-side customer list
 */
export const computeCustomerKpis = (customers = [], backendKpis = null) => {
  const formatTrend = (val, fallback = null) => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === "string") return val;
    const num = Number(val);
    if (isNaN(num)) return fallback;
    return (num >= 0 ? "+" : "") + num.toFixed(1) + "%";
  };

  const caption = backendKpis?.caption || (backendKpis ? "vs last period" : null);

  if (backendKpis) {
    const total = backendKpis.totalCustomers ?? customers.length;
    const active = backendKpis.activeCustomers ?? 0;
    const newCust = backendKpis.newCustomersLast30Days ?? 0;
    const avgSpend = backendKpis.avgCustomerSpend ?? 0;
    const tickets = backendKpis.openSupportTickets ?? 0;

    return [
      ["Total Customers", Number(total).toLocaleString("en-IN"), formatTrend(backendKpis.totalCustomersTrend), caption, "purple", FiUsers],
      ["Active Customers", Number(active).toLocaleString("en-IN"), formatTrend(backendKpis.activeCustomersTrend), caption, "green", FiUserCheck],
      ["New Customers", Number(newCust).toLocaleString("en-IN"), formatTrend(backendKpis.newCustomersTrend), caption, "blue", FiUserPlus],
      ["Avg. Customer Spend", `₹${Number(avgSpend).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, formatTrend(backendKpis.avgCustomerSpendTrend), caption, "orange", FiUsers],
      ["Support Tickets", Number(tickets).toLocaleString("en-IN"), formatTrend(backendKpis.openSupportTicketsTrend), caption, "red", FiAlertCircle],
    ];
  }

  const total = customers.length;
  const active = customers.filter((c) => c.status === "Active").length;
  const newCust = customers.filter((c) => c.segment === "New").length;
  const totalSpent = customers.reduce((sum, c) => sum + (Number(c.rawSpent || 0) || 0), 0);
  const avgSpend = total > 0 ? Math.round(totalSpent / total) : 0;

  return [
    ["Total Customers", total.toLocaleString("en-IN"), null, null, "purple", FiUsers],
    ["Active Customers", active.toLocaleString("en-IN"), null, null, "green", FiUserCheck],
    ["New Customers", newCust.toLocaleString("en-IN"), null, null, "blue", FiUserPlus],
    ["Avg. Customer Spend", `₹${avgSpend.toLocaleString("en-IN")}`, null, null, "orange", FiUsers],
    ["Support Tickets", "0", null, null, "red", FiAlertCircle],
  ];
};

// Legacy export retained for backwards compatibility
export const customersStyles = "";
