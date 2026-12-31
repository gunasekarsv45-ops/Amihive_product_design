import { FiBox, FiShoppingBag, FiPackage, FiXCircle } from "react-icons/fi";

export const productsCss = "";

export const initialCategoryTaxonomy = {};
export const initialCatalogPathTaxonomy = {};

export const categoryTaxonomy = initialCategoryTaxonomy;
export const catalogPathTaxonomy = initialCatalogPathTaxonomy;

export const buildCategoryTaxonomy = (cats = [], subs = []) => {
  const taxonomy = {};
  (cats || []).forEach((c) => {
    if (!c || !c.name) return;
    const catName = c.name.trim();
    const catSubs = (subs || [])
      .filter((s) => s && (s.categoryId === c.id || s.category?.id === c.id))
      .map((s) => s.name?.trim())
      .filter(Boolean);
    const embeddedSubs = Array.isArray(c.subcategories)
      ? c.subcategories.map((s) => (typeof s === "string" ? s : s?.name || "")).filter(Boolean)
      : [];
    taxonomy[catName] = Array.from(new Set([...catSubs, ...embeddedSubs]));
  });
  return taxonomy;
};

export const buildCatalogPathTaxonomy = (cats = [], subs = []) => {
  const taxonomy = {};
  (cats || []).forEach((c) => {
    if (!c || !c.name) return;
    const section = (c.catalogSection || c.description || c.name || "General").trim();
    if (!taxonomy[section]) taxonomy[section] = [];
    if (!taxonomy[section].includes(c.name.trim())) {
      taxonomy[section].push(c.name.trim());
    }
  });
  (subs || []).forEach((s) => {
    if (!s || !s.name) return;
    const section = (s.catalogSection || "General").trim();
    if (!taxonomy[section]) taxonomy[section] = [];
    if (!taxonomy[section].includes(s.name.trim())) {
      taxonomy[section].push(s.name.trim());
    }
  });
  return taxonomy;
};

export const slugify = (text) => {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const standardColorPalette = [];

export const initialCategoryOptions = [
  "All Categories",
];

export const categoryOptions = initialCategoryOptions;

export const seedProducts = [];

export const buildProductKpis = (productsList = []) => {
  const total = productsList.length;
  const active = productsList.filter(
    (p) =>
      String(p.status || "").toLowerCase() === "published" ||
      String(p.status || "").toLowerCase() === "active"
  ).length;
  const lowStock = productsList.filter((p) => {
    const stock = Number(
      p.available != null ? p.available : p.stock != null ? p.stock : 0
    );
    return stock > 0 && stock <= 10;
  }).length;
  const outOfStock = productsList.filter((p) => {
    const stock = Number(
      p.available != null ? p.available : p.stock != null ? p.stock : 0
    );
    return stock === 0;
  }).length;

  return [
    [
      "Total Products",
      total.toLocaleString("en-IN"),
      null,
      total === 1 ? "1 item in catalog" : `${total} items in catalog`,
      "trust",
      FiBox,
    ],
    [
      "Active Products",
      active.toLocaleString("en-IN"),
      null,
      total > 0
        ? `${((active / total) * 100).toFixed(1)}% of catalog`
        : "No active items",
      "green",
      FiShoppingBag,
    ],
    [
      "Low Stock Products",
      lowStock.toLocaleString("en-IN"),
      null,
      lowStock > 0 ? "Requires restock" : "Stock healthy",
      "orange",
      FiBox,
    ],
    [
      "Out of Stock",
      outOfStock.toLocaleString("en-IN"),
      null,
      outOfStock > 0 ? "Immediate attention" : "All SKUs in stock",
      "red",
      FiXCircle,
    ],
  ];
};

export const PRODUCT_KPIS = buildProductKpis([]);

export const PRODUCT_TABS = ["All Products", "Published", "Archived"];
