import {
  FiUsers,
  FiCheckCircle,
  FiAlertTriangle,
  FiBox,
  FiTruck,
  FiPackage,
} from "react-icons/fi";

// Inventory styling has been migrated to Tailwind CSS utility classes.
// Kept for backward compatibility with existing imports.
export const inventoryCss = "";

// Zeroed/clean initial state - all mock/dummy records removed
export const initialInventory = [];

export const inventoryTabs = [
  "All Products",
  "In Stock",
  "Low Stock",
  "Out of Stock",
  "Incoming",
  "Archived"
];

// Clean baseline taxonomy filter options (dynamic options will be appended from actual dataset)
export const inventoryCategories = ["All Categories"];

export const inventoryWarehouses = ["All Warehouses"];

export const inventorySuppliers = ["All Suppliers"];

/**
 * Formats a backend KpiTrend ({ percent, direction }) into the card text.
 * Returns "" when the trend is not available, so the card shows no fake number.
 */
export const formatKpiTrend = (trend) => {
  if (!trend || trend.percent === null || trend.percent === undefined) return "";
  const num = Number(trend.percent);
  if (Number.isNaN(num)) return "";
  return `${num > 0 ? "+" : ""}${num.toFixed(1)}%`;
};

// Baseline KPI cards before the API responds: zero values, NO trend, NO caption
export const INVENTORY_KPIS = [
  ["Total SKUs", "0", "", "", "blue", FiUsers],
  ["In Stock", "0", "", "", "green", FiCheckCircle],
  ["Low Stock", "0", "", "", "orange", FiAlertTriangle],
  ["Out of Stock", "0", "", "", "red", FiBox],
  ["Incoming Stock", "0", "", "", "blue", FiTruck],
  ["Inventory Value", "₹0", "", "", "blue", FiPackage]
];

/**
 * Computes dynamic inventory KPI cards from either:
 * 1. Backend InventoryKpiResponse DTO (values + trends come from the API)
 * 2. Client-side inventory list (counts only, no trends)
 */
export const computeInventoryKpis = (items = [], backendKpis = null) => {
  if (backendKpis) {
    const total = backendKpis.totalSkus ?? items.filter((x) => !x.archived).length;
    const inStock = backendKpis.inStock ?? 0;
    const lowStock = backendKpis.lowStock ?? 0;
    const outOfStock = backendKpis.outOfStock ?? 0;
    const incoming = backendKpis.incomingStock ?? 0;
    const value = backendKpis.inventoryValue ?? 0;

    const caption = backendKpis.comparisonLabel || "";

    const row = (label, display, trend, color, Icon) => {
      const text = formatKpiTrend(trend);
      return [label, display, text, text ? caption : "", color, Icon];
    };

    return [
      row("Total SKUs", Number(total).toLocaleString("en-IN"), backendKpis.totalSkusTrend, "blue", FiUsers),
      row("In Stock", Number(inStock).toLocaleString("en-IN"), backendKpis.inStockTrend, "green", FiCheckCircle),
      row("Low Stock", Number(lowStock).toLocaleString("en-IN"), backendKpis.lowStockTrend, "orange", FiAlertTriangle),
      row("Out of Stock", Number(outOfStock).toLocaleString("en-IN"), backendKpis.outOfStockTrend, "red", FiBox),
      row("Incoming Stock", Number(incoming).toLocaleString("en-IN"), backendKpis.incomingStockTrend, "blue", FiTruck),
      row("Inventory Value", `₹${Number(value).toLocaleString("en-IN")}`, backendKpis.inventoryValueTrend, "blue", FiPackage)
    ];
  }

  const activeItems = items.filter((x) => !x.archived);
  const total = activeItems.length;
  const inStock = activeItems.filter((x) => x.status === "In Stock").length;
  const lowStock = activeItems.filter((x) => x.status === "Low Stock").length;
  const outOfStock = activeItems.filter((x) => x.status === "Out of Stock" || x.available <= 0).length;
  const incoming = activeItems.reduce((acc, x) => acc + (Number(x.incoming) || 0), 0);
  const value = activeItems.reduce((acc, x) => acc + (Number(x.available || 0) * Number(x.price || 0)), 0);

  return [
    ["Total SKUs", total.toLocaleString("en-IN"), "", "", "blue", FiUsers],
    ["In Stock", inStock.toLocaleString("en-IN"), "", "", "green", FiCheckCircle],
    ["Low Stock", lowStock.toLocaleString("en-IN"), "", "", "orange", FiAlertTriangle],
    ["Out of Stock", outOfStock.toLocaleString("en-IN"), "", "", "red", FiBox],
    ["Incoming Stock", incoming.toLocaleString("en-IN"), "", "", "blue", FiTruck],
    ["Inventory Value", `₹${value.toLocaleString("en-IN")}`, "", "", "blue", FiPackage]
  ];
};

export const getInventoryStatusClass = (value) => {
  if (!value) return "";
  const s = String(value).toLowerCase();
  const base = "inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap";
  if (s.includes("in stock")) return `${base} bg-[#ddf7e4] text-[#159a43]`;
  if (s.includes("low stock")) return `${base} bg-[#fff0d8] text-[#d66c00]`;
  if (s.includes("out of stock")) return `${base} bg-[#ffe2df] text-[#b12626]`;
  if (s.includes("incoming")) return `${base} bg-[#e4efff] text-[#1670e8]`;
  if (s.includes("archived")) return `${base} bg-[#edf0f5] text-[#667085]`;
  return `${base} bg-[#edf0f5] text-[#667085]`;
};