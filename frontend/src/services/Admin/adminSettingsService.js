import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Settings API Service
 * ============================================================================
 * Official integration service for Settings Management page.
 * Base URL: http://localhost:8080/api / https://e-commerce-backend-2-s5hc.onrender.com/api
 * Auth: Authorization: Bearer <JWT> of a user with role ADMIN
 * ============================================================================
 */

export const DEFAULT_EMPTY_SETTINGS = {
  // General & Store Information
  storeName: "",
  supportEmail: "",
  phone: "",
  businessType: "Private Limited Company",
  currency: "INR (₹) – Indian Rupee",
  timezone: "(GMT+05:30) Asia/Kolkata",
  dateFormat: "May 18, 2025",
  timeFormat: "12 Hour (02:30 PM)",
  description: "",

  // Store Status & Modes
  storeMode: "Live",
  maintenanceMode: false,
  publicVisibility: true,
  productReviews: true,
  guestCheckout: true,
  wishlist: true,

  // Localization
  defaultLanguage: "English",
  country: "India",

  // Finance & Tax
  defaultTaxRate: "18",
  pricesIncludeTax: true,
  gstInvoice: true,

  // Shipping
  shippingRate: "99",
  freeShippingThreshold: "999",
  shiprocketEnabled: true,
  delhiveryEnabled: false,

  // Payments
  razorpayEnabled: true,
  codEnabled: true,
  stripeEnabled: false,
  autoRefunds: true,

  // Notifications
  orderEmail: true,
  promoEmail: true,
  pushNotifications: true,

  // Users & Security
  twoFactor: true,
  sessionTimeout: "30 minutes",
  allowAdminInvites: true,

  // Integrations
  razorpayIntegration: true,
  shiprocketIntegration: true,
  gaIntegration: true,

  // Logos / Images
  storeLogoUrl: "/store-logo.svg",
  faviconUrl: "/favicon.svg",
};

/**
 * Helper to capitalize store mode from server (e.g. "LIVE" -> "Live")
 */
function capitalizeMode(str) {
  if (!str) return "Live";
  const lower = String(str).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/**
 * Maps Backend API Settings DTO to Frontend UI state format.
 * Renames keys, parses numbers to strings, and capitalizes storeMode.
 */
export function apiToUi(dto = {}) {
  if (!dto || typeof dto !== "object") return { ...DEFAULT_EMPTY_SETTINGS };

  return {
    ...DEFAULT_EMPTY_SETTINGS,
    storeName: dto.storeName || "",
    supportEmail: dto.supportEmail || "",
    phone: dto.phoneNumber || "",
    businessType: dto.businessType || "Private Limited Company",
    currency: dto.currency || "INR (₹) – Indian Rupee",
    timezone: dto.timezone || "(GMT+05:30) Asia/Kolkata",
    dateFormat: dto.dateFormat || "May 18, 2025",
    timeFormat: dto.timeFormat || "12 Hour (02:30 PM)",
    description: dto.storeDescription || "",
    storeMode: capitalizeMode(dto.storeMode),
    maintenanceMode: Boolean(dto.maintenanceMode),
    publicVisibility: dto.publicVisibility !== undefined ? Boolean(dto.publicVisibility) : true,
    productReviews: dto.enableProductReviews !== undefined ? Boolean(dto.enableProductReviews) : true,
    guestCheckout: dto.enableGuestCheckout !== undefined ? Boolean(dto.enableGuestCheckout) : true,
    wishlist: dto.enableWishlist !== undefined ? Boolean(dto.enableWishlist) : true,
    defaultLanguage: dto.defaultLanguage || "English",
    country: dto.country || "India",
    defaultTaxRate:
      dto.defaultTaxRate !== null && dto.defaultTaxRate !== undefined
        ? String(dto.defaultTaxRate)
        : "18",
    shippingRate:
      dto.shippingRate !== null && dto.shippingRate !== undefined
        ? String(dto.shippingRate)
        : "99",
    freeShippingThreshold:
      dto.freeShippingThreshold !== null && dto.freeShippingThreshold !== undefined
        ? String(dto.freeShippingThreshold)
        : "999",
    orderEmail: dto.orderEmail !== undefined ? Boolean(dto.orderEmail) : true,
    promoEmail: dto.promoEmail !== undefined ? Boolean(dto.promoEmail) : true,
    pushNotifications: dto.pushNotifications !== undefined ? Boolean(dto.pushNotifications) : true,
    twoFactor: dto.twoFactor !== undefined ? Boolean(dto.twoFactor) : true,
    sessionTimeout: dto.sessionTimeout || "30 minutes",
    allowAdminInvites: dto.allowAdminInvites !== undefined ? Boolean(dto.allowAdminInvites) : true,
    razorpayEnabled: dto.razorpayEnabled !== undefined ? Boolean(dto.razorpayEnabled) : true,
    codEnabled: dto.codEnabled !== undefined ? Boolean(dto.codEnabled) : true,
    stripeEnabled: Boolean(dto.stripeEnabled),
    autoRefunds: dto.autoRefunds !== undefined ? Boolean(dto.autoRefunds) : true,
    shiprocketEnabled: dto.shiprocketEnabled !== undefined ? Boolean(dto.shiprocketEnabled) : true,
    delhiveryEnabled: Boolean(dto.delhiveryEnabled),
    pricesIncludeTax: dto.pricesIncludeTax !== undefined ? Boolean(dto.pricesIncludeTax) : true,
    gstInvoice: dto.gstInvoice !== undefined ? Boolean(dto.gstInvoice) : true,
    razorpayIntegration: dto.razorpayIntegration !== undefined ? Boolean(dto.razorpayIntegration) : true,
    shiprocketIntegration: dto.shiprocketIntegration !== undefined ? Boolean(dto.shiprocketIntegration) : true,
    gaIntegration: dto.gaIntegration !== undefined ? Boolean(dto.gaIntegration) : true,
    storeLogoUrl: dto.storeLogoUrl || "/store-logo.svg",
    faviconUrl: dto.faviconUrl || "/favicon.svg",
  };
}

/**
 * Maps Frontend UI state (or subset of changed fields) to Backend API payload.
 * Renames keys, parses numbers with Number(), and caps description at 255 chars.
 */
export function uiToApi(uiObj = {}) {
  const payload = {};

  if (uiObj.storeName !== undefined) payload.storeName = String(uiObj.storeName).trim();
  if (uiObj.supportEmail !== undefined) payload.supportEmail = String(uiObj.supportEmail).trim();
  if (uiObj.phone !== undefined) payload.phoneNumber = String(uiObj.phone).trim();
  if (uiObj.businessType !== undefined) payload.businessType = uiObj.businessType;
  if (uiObj.currency !== undefined) payload.currency = uiObj.currency;
  if (uiObj.timezone !== undefined) payload.timezone = uiObj.timezone;
  if (uiObj.dateFormat !== undefined) payload.dateFormat = uiObj.dateFormat;
  if (uiObj.timeFormat !== undefined) payload.timeFormat = uiObj.timeFormat;
  if (uiObj.description !== undefined) {
    payload.storeDescription = String(uiObj.description).slice(0, 255).trim();
  }
  if (uiObj.storeMode !== undefined) payload.storeMode = String(uiObj.storeMode).toUpperCase();
  if (uiObj.maintenanceMode !== undefined) payload.maintenanceMode = Boolean(uiObj.maintenanceMode);
  if (uiObj.publicVisibility !== undefined) payload.publicVisibility = Boolean(uiObj.publicVisibility);
  if (uiObj.productReviews !== undefined) payload.enableProductReviews = Boolean(uiObj.productReviews);
  if (uiObj.guestCheckout !== undefined) payload.enableGuestCheckout = Boolean(uiObj.guestCheckout);
  if (uiObj.wishlist !== undefined) payload.enableWishlist = Boolean(uiObj.wishlist);
  if (uiObj.defaultLanguage !== undefined) payload.defaultLanguage = uiObj.defaultLanguage;
  if (uiObj.country !== undefined) payload.country = uiObj.country;
  if (uiObj.defaultTaxRate !== undefined) payload.defaultTaxRate = Number(uiObj.defaultTaxRate) || 0;
  if (uiObj.shippingRate !== undefined) payload.shippingRate = Number(uiObj.shippingRate) || 0;
  if (uiObj.freeShippingThreshold !== undefined) {
    payload.freeShippingThreshold = Number(uiObj.freeShippingThreshold) || 0;
  }
  if (uiObj.orderEmail !== undefined) payload.orderEmail = Boolean(uiObj.orderEmail);
  if (uiObj.promoEmail !== undefined) payload.promoEmail = Boolean(uiObj.promoEmail);
  if (uiObj.pushNotifications !== undefined) payload.pushNotifications = Boolean(uiObj.pushNotifications);
  if (uiObj.twoFactor !== undefined) payload.twoFactor = Boolean(uiObj.twoFactor);
  if (uiObj.sessionTimeout !== undefined) payload.sessionTimeout = uiObj.sessionTimeout;
  if (uiObj.allowAdminInvites !== undefined) payload.allowAdminInvites = Boolean(uiObj.allowAdminInvites);
  if (uiObj.razorpayEnabled !== undefined) payload.razorpayEnabled = Boolean(uiObj.razorpayEnabled);
  if (uiObj.codEnabled !== undefined) payload.codEnabled = Boolean(uiObj.codEnabled);
  if (uiObj.stripeEnabled !== undefined) payload.stripeEnabled = Boolean(uiObj.stripeEnabled);
  if (uiObj.autoRefunds !== undefined) payload.autoRefunds = Boolean(uiObj.autoRefunds);
  if (uiObj.shiprocketEnabled !== undefined) payload.shiprocketEnabled = Boolean(uiObj.shiprocketEnabled);
  if (uiObj.delhiveryEnabled !== undefined) payload.delhiveryEnabled = Boolean(uiObj.delhiveryEnabled);
  if (uiObj.pricesIncludeTax !== undefined) payload.pricesIncludeTax = Boolean(uiObj.pricesIncludeTax);
  if (uiObj.gstInvoice !== undefined) payload.gstInvoice = Boolean(uiObj.gstInvoice);
  if (uiObj.razorpayIntegration !== undefined) {
    payload.razorpayIntegration = Boolean(uiObj.razorpayIntegration);
  }
  if (uiObj.shiprocketIntegration !== undefined) {
    payload.shiprocketIntegration = Boolean(uiObj.shiprocketIntegration);
  }
  if (uiObj.gaIntegration !== undefined) payload.gaIntegration = Boolean(uiObj.gaIntegration);

  // Images: Do NOT send base64 data to backend column
  if (uiObj.storeLogoUrl && typeof uiObj.storeLogoUrl === "string" && !uiObj.storeLogoUrl.startsWith("data:")) {
    payload.storeLogoUrl = uiObj.storeLogoUrl;
  }
  if (uiObj.faviconUrl && typeof uiObj.faviconUrl === "string" && !uiObj.faviconUrl.startsWith("data:")) {
    payload.faviconUrl = uiObj.faviconUrl;
  }

  return payload;
}

export const adminSettingsService = {
  /**
   * Endpoint 1: GET /api/admin/settings
   * Retrieve all store configuration settings across tabs.
   */
  getSettings: (config = {}) => {
    return api.get("/admin/settings", config);
  },

  /**
   * Endpoint 2: PUT /api/admin/settings
   * Save and persist modified settings (partial or full update).
   * @param {Object} payload - Mapped API payload
   */
  updateSettings: (payload, config = {}) => {
    return api.put("/admin/settings", payload, config);
  },

  /**
   * Helper endpoint: GET /api/home/store-info
   */
  getStoreInfo: (config = {}) => {
    return api.get("/home/store-info", config);
  },

  /**
   * Helper endpoint: GET /api/admin/store-health
   */
  getStoreHealth: (config = {}) => {
    return api.get("/admin/store-health", config);
  },
};

export default adminSettingsService;
