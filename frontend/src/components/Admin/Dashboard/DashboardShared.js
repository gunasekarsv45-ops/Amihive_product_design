import {
  FiTrendingUp,
  FiShoppingBag,
  FiUsers,
  FiCreditCard,
  FiClock,
  FiBox,
} from "react-icons/fi";

export const adminCss = "";

/**
 * Standard KPI card definitions with neutral unpopulated values (no mock data).
 * Used when real API data has not yet arrived or is not integrated.
 */
export const defaultKpiPlaceholders = [
  ["Total Revenue", "—", "—", "vs previous period", "success", FiTrendingUp],
  ["Orders", "—", "—", "vs previous period", "action", FiShoppingBag],
  ["Customers", "—", "—", "vs previous period", "purple", FiUsers],
  ["Avg. Order Value", "—", "—", "vs previous period", "trust", FiCreditCard],
  ["Pending Orders", "—", "—", "Requires fulfillment", "warning", FiClock],
  ["Low Stock Items", "—", "—", "Need attention", "danger", FiBox],
];

// Empty datasets - all dummy/mock data removed
export const kpis = [];
export const banners = [];
export const lowStock = [];
export const transactions = [];
export const ordersList = [];
