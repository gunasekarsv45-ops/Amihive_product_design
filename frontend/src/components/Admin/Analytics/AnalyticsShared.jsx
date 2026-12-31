import React from "react";
import {
  FiActivity,
  FiBox,
  FiRefreshCw,
  FiShoppingBag,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";

export const analyticsCss = "";

// Dynamic datasets initialized to empty arrays (zero mock data)
export const topProducts = [];

export const recentOrders = [];

export const revenueSeries = [];
export const orderSeries = [];

/**
 * Builds an SVG smooth Bézier curve from numerical series values.
 * Gracefully handles empty or single-point arrays.
 */
export function buildSmoothPath(values = [], width = 620, height = 245, padX = 38, padY = 24) {
  if (!values || values.length === 0) {
    return "";
  }
  if (values.length === 1) {
    return `M ${padX} ${height - padY} L ${width - padX} ${height - padY}`;
  }

  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({
    x: padX + (i / (values.length - 1)) * (width - padX * 2),
    y: height - padY - ((v - min) / span) * (height - padY * 2),
  }));

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

// Master KPI baseline tuples initialized with zero values (no hardcoded mock data)
export const TOP_KPIS = [
  ["Total Revenue", "₹0", null, null, "purple", FiActivity],
  ["Orders", "0", null, null, "orange", FiShoppingBag],
  ["Customers", "0", null, null, "blue", FiUsers],
  ["Avg. Order Value", "₹0", null, null, "cyan", FiBox],
  ["Conversion Rate", "0.00%", null, null, "green", FiTrendingUp],
];

export const SECONDARY_KPIS = [
  ["New Customers", "0", null, null, "purple", FiUsers],
  ["Returning Customers", "0", null, null, "cyan", FiRefreshCw],
  ["Customer Lifetime Value", "₹0", null, null, "blue", FiUserCheck],
  ["Refunds", "0", null, null, "red", FiBox],
  ["Abandoned Carts", "0", null, null, "orange", FiShoppingBag],
];
