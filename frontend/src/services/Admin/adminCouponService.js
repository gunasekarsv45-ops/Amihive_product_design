import api from "../auth/api";

/**
 * Admin Coupon / Offer Service
 * Built on services/api.js matching AdminOfferController.java (/api/admin/offers)
 * Base URL: http://localhost:8080/api (or VITE_API_BASE_URL)
 * Admin controller path: /api/admin/offers
 * Response format: bare list or object (no wrapper)
 * Errors: { "message": "..." } with status 400
 * Header: Authorization: Bearer ADMIN_TOKEN
 */

// =========================================================
// API ENDPOINTS
// =========================================================

export const getCoupons = (config = {}) => api.get("/admin/offers", config);

export const getCoupon = (id, config = {}) => api.get(`/admin/offers/${id}`, config);

export const createCoupon = (body, config = {}) => api.post("/admin/offers", body, config);

export const updateCoupon = (id, body, config = {}) => api.put(`/admin/offers/${id}`, body, config);

export const setPaused = (id, paused, config = {}) =>
  api.put(`/admin/offers/${id}/status`, null, {
    params: { paused: Boolean(paused) },
    ...config,
  });

export const deleteCoupon = (id, config = {}) => api.delete(`/admin/offers/${id}`, config);

export const searchCoupons = (keyword, config = {}) => {
  if (!keyword || !keyword.trim()) return getCoupons(config);
  return api.get(`/admin/offers/search?keyword=${encodeURIComponent(keyword.trim())}`, config);
};

export const getCouponsByStatus = (status, config = {}) => {
  if (!status || status.toUpperCase() === "ALL") return getCoupons(config);
  return api.get(`/admin/offers/status/${encodeURIComponent(status.toUpperCase())}`, config);
};

// =========================================================
// DATE HELPERS
// =========================================================

/**
 * Convert Date text like "Oct 28, 2026" or ISO string to API LocalDateTime format "2026-10-28T00:00:00" / "2026-10-28T23:59:59"
 */
export function toApiDateTime(text, endOfDay = false) {
  if (!text) return null;
  if (typeof text === "string") {
    const trimmed = text.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const datePart = trimmed.split("T")[0];
      return `${datePart}T${endOfDay ? "23:59:59" : "00:00:00"}`;
    }
  }
  const d = new Date(text);
  if (isNaN(d.getTime())) return null;
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${
    endOfDay ? "23:59:59" : "00:00:00"
  }`;
}

/**
 * Format ISO datetime "2026-10-01T00:00:00" to readable "Oct 01, 2026"
 */
export function formatCouponDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
}

// =========================================================
// MAPPERS
// =========================================================

const CODE_TONES = ["red", "blue", "green", "orange", "purple", "cyan", "yellow"];

/**
 * Maps an API OfferResponse row to UI coupon format
 */
export function mapCoupon(row) {
  if (!row) return null;

  // Type: PERCENTAGE / FIXED / SHIPPING -> Percentage / Fixed / Shipping
  let type = "Percentage";
  const rawType = String(row.discountType || "").toUpperCase();
  if (rawType === "FIXED") type = "Fixed";
  else if (rawType === "SHIPPING") type = "Shipping";

  const numVal = Number(row.discountValue || 0);

  // Discount text from type and value: "20% OFF", "₹100 OFF", "Free Shipping"
  let discount = "";
  if (type === "Percentage") {
    discount = `${numVal}% OFF`;
  } else if (type === "Fixed") {
    discount = `₹${numVal.toLocaleString("en-IN")} OFF`;
  } else {
    discount = "Free Shipping";
  }

  // Status: ACTIVE, SCHEDULED, EXPIRED, PAUSED -> Active, Scheduled, Expired, Paused
  const rawStatus = String(row.status || "ACTIVE").toUpperCase();
  let status = "Active";
  if (rawStatus === "PAUSED") status = "Paused";
  else if (rawStatus === "SCHEDULED") status = "Scheduled";
  else if (rawStatus === "EXPIRED") status = "Expired";

  // Audience: ALL_CUSTOMERS -> All Customers, etc.
  const rawAud = String(row.audience || "ALL_CUSTOMERS").toUpperCase();
  let audience = "All Customers";
  if (rawAud.includes("NEW")) audience = "New Customers";
  else if (rawAud.includes("REPEAT")) audience = "Repeat Customers";
  else if (rawAud.includes("VIP")) audience = "VIP Customers";

  // codeTone from id modulo 7
  const codeTone = CODE_TONES[Math.abs((row.id || 0) % CODE_TONES.length)];

  const isPaused = status === "Paused";

  return {
    id: row.id,
    code: (row.couponCode || "").toUpperCase(),
    name: row.title || "",
    description: row.description || "",
    type,
    discountValue: numVal,
    discount,
    minOrder: Number(row.minOrderValue || 0),
    used: Number(row.usageCount || 0),
    limit: row.usageLimit != null ? Number(row.usageLimit) : null,
    start: formatCouponDate(row.startDate),
    end: formatCouponDate(row.endDate),
    rawStart: row.startDate,
    rawEnd: row.endDate,
    status,
    audience,
    codeTone,
    productId: row.productId ?? null,
    productName: row.productName ?? null,
    productPrice: row.productPrice ?? null,
    discountAmount: row.discountAmount ?? null,
    discountedPrice: row.discountedPrice ?? null,
    paused: isPaused,
  };
}

/**
 * Builds OfferRequest JSON from form state and original row for full-replace PUT / POST
 */
export function toCouponRequest(f, original) {
  const rawType = String(f.type || "Percentage").toUpperCase();
  let discountType = "PERCENTAGE";
  if (rawType.includes("FIXED") || rawType.includes("FLAT")) discountType = "FIXED";
  else if (rawType.includes("SHIP")) discountType = "SHIPPING";

  const numVal = discountType === "SHIPPING" ? 0 : Number(f.discountValue || 0);

  let audience = "ALL_CUSTOMERS";
  const rawAud = String(f.audience || "All Customers").toUpperCase();
  if (rawAud.includes("NEW")) audience = "NEW_CUSTOMERS";
  else if (rawAud.includes("REPEAT")) audience = "REPEAT_CUSTOMERS";
  else if (rawAud.includes("VIP")) audience = "VIP_CUSTOMERS";

  const startDate = toApiDateTime(f.start, false) || original?.rawStart || null;
  const endDate = toApiDateTime(f.end, true) || original?.rawEnd || null;

  return {
    title: (f.name || "").trim(),
    description: (f.description || "").trim(),
    discountType,
    discountValue: numVal,
    startDate,
    endDate,
    couponCode: (f.code || "").trim().toUpperCase(),
    minOrderValue: Number(f.minOrder || 0),
    usageLimit: f.limit === "" || f.limit == null ? null : Number(f.limit),
    audience,
    paused: f.status === "Paused",
    productId: original ? (original.productId ?? null) : null,
  };
}

/**
 * Stats builder for KPIs, tabs, distribution, and rankings
 */
export function buildCouponStats(rows = []) {
  const by = (fn) => rows.filter(fn).length;
  const sum = (fn) => rows.reduce((s, r) => s + (Number(fn(r)) || 0), 0);

  const total = rows.length;
  const active = by((r) => r.status === "Active");
  const scheduled = by((r) => r.status === "Scheduled");
  const expired = by((r) => r.status === "Expired");
  const paused = by((r) => r.status === "Paused");
  const redeemed = sum((r) => r.used);

  const byType = ["Percentage", "Fixed", "Shipping"].map((t) => {
    const couponsCount = by((r) => r.type === t);
    const red = sum((r) => (r.type === t ? r.used : 0));
    return {
      type: t,
      coupons: couponsCount,
      redeemed: red,
    };
  });

  return {
    total,
    active,
    scheduled,
    expired,
    paused,
    redeemed,
    byType,
  };
}

export const adminCouponService = {
  getCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  setPaused,
  deleteCoupon,
  searchCoupons,
  getCouponsByStatus,
  mapCoupon,
  toCouponRequest,
  toApiDateTime,
  formatCouponDate,
  buildCouponStats,
};

export default adminCouponService;
