import { FiTag, FiAward, FiLayers, FiBox } from "react-icons/fi";

export const initialBrands = [];

/**
 * Normalizes backend brand object into frontend format
 * Backend fields:
 * - id (number)
 * - name (string)
 * - code (string, UPPER CASE)
 * - primaryCategory (string)
 * - countryOfOrigin (string)
 * - status ("Active" | "Inactive")
 * - badgeColor (string hex, #rrggbb)
 * - description (string)
 * - editions (string[])
 * - productCount (number, read only)
 * - seriesCount (number, read only)
 */
export const normalizeBrand = (b) => {
  if (!b) return null;
  let meta = {};
  let cleanDesc = b.description || b.tagline || "";
  try {
    if (typeof cleanDesc === "string" && cleanDesc.startsWith("{") && cleanDesc.endsWith("}")) {
      meta = JSON.parse(cleanDesc);
      cleanDesc = meta.description || "";
    }
  } catch {}

  const name = b.name || "";
  const code = (b.code || b.skuPrefix || meta.code || (name ? name.slice(0, 3).toUpperCase() : "")).toUpperCase();
  const primaryCategory = b.primaryCategory || meta.category || b.category || "";
  const countryOfOrigin = b.countryOfOrigin || b.country || meta.origin || b.origin || "";
  const status = b.status || meta.status || "Active";
  const badgeColor = b.badgeColor || b.badgeColour || meta.color || b.color || "#0056c3";

  let editions = [];
  if (Array.isArray(b.editions)) {
    editions = b.editions;
  } else if (Array.isArray(b.series)) {
    editions = b.series;
  } else if (Array.isArray(meta.editions)) {
    editions = meta.editions;
  } else if (meta.editions) {
    editions = [meta.editions];
  }

  const seriesCount = b.seriesCount != null ? Number(b.seriesCount) : editions.length;
  const productCount = b.productCount != null ? Number(b.productCount) : 0;

  return {
    id: b.id,
    name,
    code,
    origin: countryOfOrigin,
    countryOfOrigin,
    category: primaryCategory,
    primaryCategory,
    description: cleanDesc,
    status,
    logoText: meta.logoText || code || (name ? name.slice(0, 3).toUpperCase() : "BRD"),
    color: badgeColor,
    badgeColor,
    editions,
    seriesCount,
    productCount,
    featured: Boolean(b.featured || meta.featured),
    logoUrl: b.logoUrl || meta.logoUrl || "",
    imageUrl: b.logoUrl || meta.logoUrl || "",
  };
};

/**
 * Builds request payload for POST /admin/brands and PUT /admin/brands/{id}
 * Respects all constraints:
 * - name: required, trimmed
 * - code: uppercase, trimmed
 * - primaryCategory: trimmed string
 * - countryOfOrigin: trimmed string
 * - status: "Active" or "Inactive"
 * - badgeColor: #RRGGBB format in lower case
 * - description: string up to 1000 chars
 * - editions: list of strings, trimmed, unique (case-insensitive), no empty items
 */
export const toBackendBrandPayload = (b) => {
  if (!b) return {};
  const name = (b.name || "").trim();
  const code = (b.code || b.skuPrefix || "").trim().toUpperCase();
  const primaryCategory = (b.primaryCategory || b.category || "").trim();
  const countryOfOrigin = (b.countryOfOrigin || b.country || b.origin || "").trim();
  const status = b.status === "Inactive" ? "Inactive" : "Active";

  // Normalize color to 6-digit hex format #RRGGBB
  let rawColor = (b.badgeColor || b.badgeColour || b.color || "#0056c3").trim();
  if (!rawColor.startsWith("#")) rawColor = `#${rawColor}`;
  let badgeColor = "#0056c3";
  if (/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
    badgeColor = rawColor.toLowerCase();
  } else if (/^#[0-9a-fA-F]{3}$/.test(rawColor)) {
    badgeColor = `#${rawColor[1]}${rawColor[1]}${rawColor[2]}${rawColor[2]}${rawColor[3]}${rawColor[3]}`.toLowerCase();
  }

  const description = (b.description || b.tagline || "").trim().slice(0, 1000);

  const editions = [];
  const rawEditions = Array.isArray(b.editions) ? b.editions : (Array.isArray(b.series) ? b.series : []);
  const seen = new Set();
  rawEditions.forEach((item) => {
    const trimmed = String(item || "").trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      editions.push(trimmed);
    }
  });

  return {
    name,
    code,
    primaryCategory,
    countryOfOrigin,
    status,
    badgeColor,
    description,
    editions,
  };
};

/**
 * Builds KPI metrics from GET /admin/brands/kpis response:
 * - totalBrands
 * - activeBrands
 * - totalSeries
 * - linkedProducts
 */
export const buildBrandKpis = (brandsList = [], productsList = [], kpis = null) => {
  const total = kpis?.totalBrands != null ? Number(kpis.totalBrands) : brandsList.length;
  const active = kpis?.activeBrands != null ? Number(kpis.activeBrands) : brandsList.filter((b) => b.status === "Active").length;

  // Total brand editions across all brands
  const totalEditions = kpis?.totalSeries != null
    ? Number(kpis.totalSeries)
    : brandsList.reduce(
        (acc, b) => acc + (b.seriesCount != null ? Number(b.seriesCount) : (Array.isArray(b.editions) ? b.editions.length : 0)),
        0
      );

  // Products linked to a recognized brand
  const linkedProducts = kpis?.linkedProducts != null
    ? Number(kpis.linkedProducts)
    : (productsList || []).filter((p) => {
        const brandName = (p.brand || "").trim().toLowerCase();
        return brandsList.some((b) => b.name?.toLowerCase() === brandName);
      }).length;

  return [
    [
      "Total Brands",
      total.toLocaleString("en-IN"),
      null,
      `${total} registered brand${total === 1 ? "" : "s"}`,
      "trust",
      FiTag,
    ],
    [
      "Active Brands",
      active.toLocaleString("en-IN"),
      null,
      total > 0 ? `${((active / total) * 100).toFixed(0)}% operational` : "0%",
      "positive",
      FiAward,
    ],
    [
      "Series / Editions",
      totalEditions.toLocaleString("en-IN"),
      null,
      "Available across catalog",
      "neutral",
      FiLayers,
    ],
    [
      "Linked Products",
      linkedProducts.toLocaleString("en-IN"),
      null,
      `${linkedProducts} items associated`,
      "trust",
      FiBox,
    ],
  ];
};
