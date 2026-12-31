import React from "react";
import {
  FiTag,
  FiCheck,
  FiActivity,
  FiPercent,
  FiCalendar,
  FiClock,
  FiRefreshCw,
  FiPauseCircle,
  FiPlayCircle,
} from "react-icons/fi";
import { buildCouponStats } from "../../../services/Admin/adminCouponService";

export const couponsCss = "";

// Initialized to empty array — no mock or dummy data
export const initialCoupons = [];

// Initialized to empty array — dynamically calculated from API rows
export const distribution = [];

// Default zeroed KPI cards preserving trend percentages
export const COUPON_KPIS = [
  ["Total Coupons", "0", null, null, "trust", FiTag],
  ["Active Coupons", "0", null, null, "green", FiCheck],
  ["Coupons Redeemed", "0", null, null, "orange", FiActivity],
  ["Total Discount Given", "-", null, null, "purple", FiPercent],
  ["Expired Coupons", "0", null, null, "red", FiCalendar],
];

export const COUPON_TABS = [
  ["All Coupons", 0],
  ["Active", 0],
  ["Scheduled", 0],
  ["Expired", 0],
];

export const STATUS_FILTER_OPTIONS = [
  { value: "All", label: "Status: All" },
  "Active",
  "Scheduled",
  "Expired",
  "Paused",
];

export const TYPE_FILTER_OPTIONS = [
  { value: "All", label: "Type: All" },
  "Percentage",
  "Fixed",
  "Shipping",
];

export const DISCOUNT_TYPE_OPTIONS = [
  { value: "Percentage", label: "Percentage (%)" },
  { value: "Fixed", label: "Fixed Amount (Flat ₹)" },
  { value: "Shipping", label: "Free Shipping" },
];

export const AUDIENCE_OPTIONS = [
  "All Customers",
  "New Customers",
  "Repeat Customers",
  "VIP Customers",
];

// Modal status allows choosing Active or Paused (Scheduled and Expired are calculated by dates)
export const COUPON_MODAL_STATUS_OPTIONS = [
  "Active",
  "Paused",
];

/**
 * Dynamically computes KPI cards from loaded coupons
 */
export function computeCouponKpis(coupons = []) {
  if (!Array.isArray(coupons) || coupons.length === 0) {
    return COUPON_KPIS;
  }

  const stats = buildCouponStats(coupons);

  return [
    ["Total Coupons", String(stats.total), null, null, "trust", FiTag],
    ["Active Coupons", String(stats.active), null, null, "green", FiCheck],
    [
      "Coupons Redeemed",
      stats.redeemed.toLocaleString("en-IN"),
      null,
      null,
      "orange",
      FiActivity,
    ],
    [
      "Total Discount Given",
      "-",
      null,
      null,
      "purple",
      FiPercent,
    ],
    ["Expired Coupons", String(stats.expired), null, null, "red", FiCalendar],
  ];
}

/**
 * Dynamically computes tab counts from loaded coupons
 */
export function computeCouponTabs(coupons = []) {
  if (!Array.isArray(coupons) || coupons.length === 0) {
    return COUPON_TABS;
  }

  const stats = buildCouponStats(coupons);

  return [
    ["All Coupons", stats.total],
    ["Active", stats.active],
    ["Scheduled", stats.scheduled],
    ["Expired", stats.expired],
  ];
}

/**
 * Dynamically computes redemptions distribution by discount type
 */
export function computeCouponDistribution(coupons = []) {
  if (!Array.isArray(coupons) || coupons.length === 0) {
    return [];
  }

  const stats = buildCouponStats(coupons);
  const totalRedeemed = stats.redeemed;

  const pct = stats.byType.find((b) => b.type === "Percentage") || { coupons: 0, redeemed: 0 };
  const fixed = stats.byType.find((b) => b.type === "Fixed") || { coupons: 0, redeemed: 0 };
  const ship = stats.byType.find((b) => b.type === "Shipping") || { coupons: 0, redeemed: 0 };

  const calcPercent = (val) => {
    if (totalRedeemed === 0) return "0.0%";
    return `${((val / totalRedeemed) * 100).toFixed(1)}%`;
  };

  return [
    {
      label: "Percentage",
      percent: calcPercent(pct.redeemed),
      count: pct.redeemed,
      amount: `${pct.redeemed.toLocaleString("en-IN")} uses`,
      color: "#7c4dff",
      couponsCount: pct.coupons,
    },
    {
      label: "Fixed Amount",
      percent: calcPercent(fixed.redeemed),
      count: fixed.redeemed,
      amount: `${fixed.redeemed.toLocaleString("en-IN")} uses`,
      color: "#ff6b00",
      couponsCount: fixed.coupons,
    },
    {
      label: "Free Shipping",
      percent: calcPercent(ship.redeemed),
      count: ship.redeemed,
      amount: `${ship.redeemed.toLocaleString("en-IN")} uses`,
      color: "#16a34a",
      couponsCount: ship.coupons,
    },
  ];
}

/**
 * Computes top performing coupons sorted by used (high first), then id (high first)
 */
export function computeTopPerformingCoupons(coupons = [], limit = 5) {
  if (!Array.isArray(coupons) || coupons.length === 0) {
    return [];
  }

  return [...coupons]
    .filter((c) => (c.used || 0) > 0)
    .sort((a, b) => {
      const diff = (b.used || 0) - (a.used || 0);
      if (diff !== 0) return diff;
      return (b.id || 0) - (a.id || 0);
    })
    .slice(0, limit)
    .map((c, index) => {
      const redeemed = Number(c.used || 0);
      const usageLimit = c.limit != null ? Number(c.limit) : null;
      const rate = usageLimit ? `${((redeemed / usageLimit) * 100).toFixed(1)}%` : "—";
      return {
        rank: index + 1,
        code: c.code,
        name: c.name || "Coupon",
        discount: c.discount || `${c.discountValue || 0}% OFF`,
        redeemed,
        limit: usageLimit,
        rate,
        status: c.status,
      };
    });
}

/**
 * Derived activity feed from coupons startDate and endDate
 */
export function computeRecentCouponActivities(coupons = []) {
  if (!Array.isArray(coupons) || coupons.length === 0) {
    return [];
  }

  const now = new Date().getTime();
  const events = [];

  coupons.forEach((c) => {
    if (c.rawStart) {
      const startTime = new Date(c.rawStart).getTime();
      if (!isNaN(startTime) && startTime <= now) {
        events.push({
          code: c.code,
          title: `${c.code} coupon started`,
          text: `Promotional coupon started on ${c.start}`,
          time: c.start,
          timestamp: startTime,
          icon: FiTag,
          tone: "orange",
        });
      }
    }
    if (c.rawEnd) {
      const endTime = new Date(c.rawEnd).getTime();
      if (!isNaN(endTime) && endTime <= now) {
        events.push({
          code: c.code,
          title: `${c.code} coupon expired`,
          text: `Validity period ended on ${c.end}`,
          time: c.end,
          timestamp: endTime,
          icon: FiClock,
          tone: "red",
        });
      }
    }
  });

  return events.sort((a, b) => b.timestamp - a.timestamp);
}
