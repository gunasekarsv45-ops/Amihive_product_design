import {
  FiRotateCcw,
  FiClock,
  FiTruck,
  FiPackage,
  FiAlertTriangle,
  FiCheckCircle,
} from "react-icons/fi";

export const returnsCss = "";

export const initialReturns = [];

export const RETURN_TABS = [
  "All",
  "Requested",
  "Approved",
  "Pickup Scheduled",
  "Received",
  "Refunded",
  "Rejected",
];

export const RETURN_REASONS = [
  "All Reasons",
  "Size too small",
  "Size too large",
  "Not as described",
  "Received damaged",
  "Not working",
  "Changed my mind",
  "Wrong item sent",
  "Product leaked",
];

export const RETURN_CATEGORIES = [
  "All Categories",
];

export const buildReturnKpis = (returnsList = []) => {
  const total = returnsList.length;
  const pendingApproval = returnsList.filter(
    (r) => r.status === "Pending Approval" || r.status === "Requested"
  ).length;
  const pickupScheduled = returnsList.filter(
    (r) => r.status === "Pickup Scheduled"
  ).length;
  const received = returnsList.filter((r) => r.status === "Received").length;
  const refundPending = returnsList.filter(
    (r) => r.refundStatus === "Pending"
  ).length;
  const refunded = returnsList.filter(
    (r) => r.status === "Refunded" || r.refundStatus === "Refunded"
  ).length;

  const refundRate =
    total > 0
      ? `${((refunded / total) * 100).toFixed(1)}% completed`
      : "0% completed";

  return [
    [
      "Total Returns",
      total.toLocaleString("en-IN"),
      null,
      total === 1 ? "1 return recorded" : `${total} returns recorded`,
      "blue",
      FiRotateCcw,
    ],
    [
      "Pending Approval",
      pendingApproval.toLocaleString("en-IN"),
      null,
      pendingApproval > 0 ? "Awaiting review" : "No pending returns",
      "orange",
      FiClock,
    ],
    [
      "Pickup Scheduled",
      pickupScheduled.toLocaleString("en-IN"),
      null,
      pickupScheduled > 0 ? "In transit" : "No pickups scheduled",
      "blue",
      FiTruck,
    ],
    [
      "Received",
      received.toLocaleString("en-IN"),
      null,
      received > 0 ? "Ready for inspection" : "No items received",
      "purple",
      FiPackage,
    ],
    [
      "Refund Pending",
      refundPending.toLocaleString("en-IN"),
      null,
      refundPending > 0 ? "Needs disbursement" : "No refunds pending",
      "red",
      FiAlertTriangle,
    ],
    [
      "Refunded",
      refunded.toLocaleString("en-IN"),
      null,
      refundRate,
      "green",
      FiCheckCircle,
    ],
  ];
};

export const RETURN_KPIS = buildReturnKpis([]);

export const defaultPolicyData = {
  windowDays: "",
  windowDesc: "",
  condition: "",
  packaging: "",
  exceptions: "",
  reversePickup: "",
};

export const calculateTopReturnReasons = (returnsList = []) => {
  if (!returnsList || returnsList.length === 0) return [];
  const counts = {};
  returnsList.forEach((r) => {
    const reason = r.reason || "Other reasons";
    counts[reason] = (counts[reason] || 0) + 1;
  });
  const colors = [
    "#0056c3",
    "#fd661d",
    "#e5484d",
    "#7c4dff",
    "#0b6b1d",
    "#6b7280",
  ];
  const total = returnsList.length;
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([reason, count], idx) => ({
      reason,
      count: `${count} return${count === 1 ? "" : "s"}`,
      pct: Math.round((count / total) * 100),
      color: colors[idx % colors.length],
    }));
};

export const topReturnReasons = [];

export const getReturnStatusClass = (value) => {
  if (!value || value === "-") return "";
  return `status ${String(value).toLowerCase().replaceAll(" ", "-")}`;
};
