import {
  FiUsers,
  FiUserPlus,
  FiShoppingCart,
  FiTag,
  FiHeart,
  FiRefreshCw,
  FiGift,
  FiBriefcase,
  FiUserCheck,
  FiTarget,
  FiBarChart2,
  FiMail,
} from "react-icons/fi";

export const css = "";
export const segmentsStyles = "";

// Zeroed initial state - all mock / dummy records removed
export const initialSegments = [];

// Clean baseline distribution array
export const distribution = [];

// Clean baseline segment tabs
export const SEGMENT_TABS = [
  ["All Segments", 0],
  ["Active", 0],
  ["Inactive", 0],
  ["System Segments", 0],
  ["Custom Segments", 0],
];

export const SEGMENT_STATUS_OPTIONS = [
  { value: "All", label: "Status: All" },
  "Active",
  "Inactive",
];

export const SEGMENT_TYPE_OPTIONS = [
  { value: "All", label: "Type: All" },
  "System",
  "Custom",
];

export const defaultSegmentKpis = [
  ["Total Segments", "0", null, null, "trust", FiUsers],
  ["Active Segments", "0", null, null, "green", FiUserCheck],
  ["Total Customers", "0", null, null, "purple", FiTarget],
  ["Avg. Segment Size", "0", null, null, "orange", FiBarChart2],
  ["Campaigns Sent", "0", null, null, "red", FiMail],
];

export const segmentIconMap = {
  vip: FiUsers,
  new: FiUserPlus,
  spenders: FiShoppingCart,
  discount: FiTag,
  repeat: FiHeart,
  inactive: FiRefreshCw,
  birthday: FiGift,
  corporate: FiBriefcase,
};

/**
 * Computes dynamic Segment KPI cards from either:
 * 1. Backend SegmentKpiResponse DTO
 * 2. Client-side segments list
 */
export const computeSegmentKpis = (segments = [], backendKpis = null) => {
  const formatTrend = (val, fallback = null) => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === "string") return val;
    const num = Number(val);
    if (isNaN(num)) return fallback;
    return (num >= 0 ? "+" : "") + num.toFixed(1) + "%";
  };

  const caption = backendKpis?.caption || (backendKpis ? "vs last period" : null);

  if (backendKpis) {
    const total = backendKpis.totalSegments ?? segments.length;
    const active = backendKpis.activeSegments ?? 0;
    const customers = backendKpis.totalCustomers ?? 0;
    const avgSize = backendKpis.avgSegmentSize ?? (total > 0 ? Math.round(customers / total) : 0);
    const campaigns = backendKpis.campaignsSent ?? 0;

    return [
      ["Total Segments", Number(total).toLocaleString("en-IN"), formatTrend(backendKpis.totalSegmentsTrend), caption, "trust", FiUsers],
      ["Active Segments", Number(active).toLocaleString("en-IN"), formatTrend(backendKpis.activeSegmentsTrend), caption, "green", FiUserCheck],
      ["Total Customers", Number(customers).toLocaleString("en-IN"), formatTrend(backendKpis.totalCustomersTrend), caption, "purple", FiTarget],
      ["Avg. Segment Size", Number(avgSize).toLocaleString("en-IN", { maximumFractionDigits: 0 }), formatTrend(backendKpis.avgSegmentSizeTrend), caption, "orange", FiBarChart2],
      ["Campaigns Sent", Number(campaigns).toLocaleString("en-IN"), formatTrend(backendKpis.campaignsSentTrend), caption, "red", FiMail],
    ];
  }

  const total = segments.length;
  const active = segments.filter((s) => s.status === "Active").length;
  const totalCust = segments.reduce((sum, s) => sum + (Number(s.customers) || 0), 0);
  const avgSize = total > 0 ? Math.round(totalCust / total) : 0;
  const campaigns = segments.reduce((sum, s) => sum + (Number(s.campaignsSent) || 0), 0);

  return [
    ["Total Segments", total.toLocaleString("en-IN"), null, null, "trust", FiUsers],
    ["Active Segments", active.toLocaleString("en-IN"), null, null, "green", FiUserCheck],
    ["Total Customers", totalCust.toLocaleString("en-IN"), null, null, "purple", FiTarget],
    ["Avg. Segment Size", avgSize.toLocaleString("en-IN"), null, null, "orange", FiBarChart2],
    ["Campaigns Sent", campaigns.toLocaleString("en-IN"), null, null, "red", FiMail],
  ];
};
