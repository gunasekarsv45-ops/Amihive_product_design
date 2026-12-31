import { FiSliders, FiEye, FiGrid, FiBox } from "react-icons/fi";

export const initialColorVariants = [];
export const initialSizeVariants = [];

/**
 * Normalizes backend color object into frontend structure
 * Backend response: { id, name, hexCode, description, status, usageCount }
 */
export const normalizeColor = (c) => {
  if (!c) return null;
  let rawHex = (c.hexCode || c.hex || "#000000").trim();
  if (!rawHex.startsWith("#")) rawHex = `#${rawHex}`;
  let hexCode = "#000000";
  if (/^#[0-9a-fA-F]{6}$/.test(rawHex)) {
    hexCode = rawHex.toUpperCase();
  } else if (/^#[0-9a-fA-F]{3}$/.test(rawHex)) {
    hexCode = `#${rawHex[1]}${rawHex[1]}${rawHex[2]}${rawHex[2]}${rawHex[3]}${rawHex[3]}`.toUpperCase();
  }

  return {
    id: c.id,
    name: c.name || "Unnamed Color",
    hex: hexCode,
    hexCode: hexCode,
    code: hexCode,
    description: c.description || "",
    status: c.status || "Active",
    usageCount: c.usageCount != null ? Number(c.usageCount) : 0,
    group: "Color Swatches",
    kind: "color",
  };
};

/**
 * Builds payload for POST /admin/colors and PUT /admin/colors/{id}
 * Body: { name, hexCode, status }
 */
export const toBackendColorPayload = (c) => {
  if (!c) return {};
  const name = (c.name || "").trim();
  let rawHex = (c.hexCode || c.hex || "#000000").trim();
  if (!rawHex.startsWith("#")) rawHex = `#${rawHex}`;
  let hexCode = "#000000";
  if (/^#[0-9a-fA-F]{6}$/.test(rawHex)) {
    hexCode = rawHex.toUpperCase();
  } else if (/^#[0-9a-fA-F]{3}$/.test(rawHex)) {
    hexCode = `#${rawHex[1]}${rawHex[1]}${rawHex[2]}${rawHex[2]}${rawHex[3]}${rawHex[3]}`.toUpperCase();
  }

  const payload = {
    name,
    hexCode,
    status: c.status === "Inactive" ? "Inactive" : "Active",
  };

  if (c.description) {
    payload.description = String(c.description).trim().slice(0, 1000);
  }

  return payload;
};

/**
 * Normalizes backend size object into frontend structure
 * Backend response: { id, name, description, categoryGroup, skuSuffix, status, usageCount }
 */
export const normalizeSize = (s) => {
  if (!s) return null;
  const group = s.categoryGroup || s.group || s.category || "Clothes & Apparel";
  const skuSuffix = (s.skuSuffix || s.skuCodeSuffix || s.suffix || s.code || s.name || "").trim().toUpperCase();

  return {
    id: s.id,
    name: s.name || s.dimensionName || "Standard Size",
    code: skuSuffix,
    skuSuffix,
    group: group,
    categoryGroup: group,
    description: s.description || "",
    status: s.status || "Active",
    usageCount: s.usageCount != null ? Number(s.usageCount) : 0,
    kind: "size",
  };
};

/**
 * Builds payload for POST /admin/sizes and PUT /admin/sizes/{id}
 * Body: { categoryGroup, name, skuSuffix, status }
 */
export const toBackendSizePayload = (s) => {
  if (!s) return {};
  const name = (s.name || s.dimensionName || "").trim();
  const categoryGroup = (s.categoryGroup || s.group || s.category || "Clothes & Apparel").trim();
  const skuSuffix = (s.skuSuffix || s.skuCodeSuffix || s.suffix || s.code || name).trim().toUpperCase();

  const payload = {
    name,
    categoryGroup,
    skuSuffix,
    status: s.status === "Inactive" ? "Inactive" : "Active",
  };

  if (s.description) {
    payload.description = String(s.description).trim().slice(0, 1000);
  }

  return payload;
};

/**
 * Builds KPI metrics from GET /admin/variant-attributes/kpis:
 * { totalVariantAttributes, colorSwatches, sizeSpecPresets, productsWithVariants }
 */
export const buildVariantKpis = (colors = [], sizes = [], products = [], kpis = null) => {
  const totalAttributes = kpis?.totalVariantAttributes != null
    ? Number(kpis.totalVariantAttributes)
    : colors.length + sizes.length;
  const colorSwatches = kpis?.colorSwatches != null
    ? Number(kpis.colorSwatches)
    : colors.filter((c) => c.status === "Active").length;
  const sizeSpecPresets = kpis?.sizeSpecPresets != null
    ? Number(kpis.sizeSpecPresets)
    : sizes.filter((s) => s.status === "Active").length;

  const productsWithVariants = kpis?.productsWithVariants != null
    ? Number(kpis.productsWithVariants)
    : (products || []).filter(
        (p) =>
          (Array.isArray(p.colors) && p.colors.length > 0) ||
          (Array.isArray(p.sizes) && p.sizes.length > 0) ||
          (Array.isArray(p.variants) && p.variants.length > 0)
      ).length;

  return [
    [
      "Total Variant Attributes",
      totalAttributes.toLocaleString("en-IN"),
      null,
      `${colors.length} colors & ${sizes.length} specs`,
      "trust",
      FiSliders,
    ],
    [
      "Color Swatches",
      colorSwatches.toLocaleString("en-IN"),
      null,
      `${colorSwatches} palette tones`,
      "positive",
      FiEye,
    ],
    [
      "Size / Spec Presets",
      sizeSpecPresets.toLocaleString("en-IN"),
      null,
      "Across catalog groups",
      "neutral",
      FiGrid,
    ],
    [
      "Products with Variants",
      productsWithVariants.toLocaleString("en-IN"),
      null,
      `${productsWithVariants} catalog items configured`,
      "trust",
      FiBox,
    ],
  ];
};
