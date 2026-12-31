import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Integrations API Service
 * ============================================================================
 * Official integration service for Integrations page.
 * Base URL: http://localhost:8080/api / https://e-commerce-backend-2-s5hc.onrender.com/api
 * Auth: Authorization: Bearer <JWT> of a user with role ADMIN
 * ============================================================================
 */

export const DEFAULT_INTEGRATION_KPIS = [
  ["Total Integrations", "0", "0%", "vs last 7 days", "purple"],
  ["Active Integrations", "0", "0%", "vs last 7 days", "success"],
  ["Inactive Integrations", "0", "0%", "vs last 7 days", "warning"],
  ["Failed Integrations", "0", "0%", "vs last 7 days", "danger"],
  ["Successful Syncs", "0", "0%", "vs last 7 days", "trust"],
];

export function deriveBrand(name = "") {
  const s = String(name).toLowerCase();
  if (s.includes("shopify")) return "shopify";
  if (s.includes("razorpay")) return "razorpay";
  if (s.includes("shiprocket")) return "shiprocket";
  if (s.includes("mailchimp")) return "mailchimp";
  if (s.includes("google") || s.includes("analytics")) return "google";
  if (s.includes("whatsapp")) return "whatsapp";
  if (s.includes("facebook") || s.includes("meta") || s.includes("pixel")) return "facebook";
  return "custom";
}

export function formatRelativeTime(iso) {
  if (!iso) return "Never";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "Never";
    const diffMs = Date.now() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  } catch {
    return "Never";
  }
}

export function formatIsoDateTime(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return (
      d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }) +
      " " +
      d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    );
  } catch {
    return "";
  }
}

/**
 * Normalizes backend integration entity into standard UI representation.
 */
export function dtoToIntegration(dto = {}) {
  if (!dto || typeof dto !== "object") return null;

  const rawId = dto.id;
  const statusUpper = String(dto.status || "INACTIVE").toUpperCase();
  const status =
    statusUpper === "ACTIVE"
      ? "Active"
      : statusUpper === "FAILED"
      ? "Failed"
      : "Inactive";

  return {
    id: rawId,
    rawId,
    name: dto.name || "Untitled Integration",
    subtitle: dto.category || "Third-party Integration",
    category: dto.category || "E-commerce",
    description: dto.description || "",
    status,
    brand: deriveBrand(dto.name),
    webhook: dto.webhookUrl || "",
    webhookUrl: dto.webhookUrl || "",
    frequency: dto.syncFrequency || "Manual",
    syncFrequency: dto.syncFrequency || "Manual",
    lastSyncAt: dto.lastSyncAt || null,
    connectedAt: dto.connectedAt || null,
    lastSyncPrimary: dto.lastSyncAt ? formatRelativeTime(dto.lastSyncAt) : "Never",
    lastSyncSecondary: dto.lastSyncAt ? formatIsoDateTime(dto.lastSyncAt) : "",
    nextSyncPrimary: "-",
    nextSyncSecondary: "",
    connectedOn: dto.connectedAt ? formatIsoDateTime(dto.connectedAt) : "—",
    dataSync: [],
  };
}

export const adminIntegrationService = {
  /**
   * Endpoint 1: GET /api/admin/integrations
   * Fetch list of all third-party integrations with optional status and keyword params.
   * @param {Object} [params] - { status: "ACTIVE"|"INACTIVE"|"FAILED", keyword: string }
   */
  getIntegrations: (params = {}, config = {}) => {
    const cleanParams = {};
    if (params.status && params.status !== "All") {
      cleanParams.status = String(params.status).toUpperCase();
    }
    if (params.keyword && params.keyword.trim()) {
      cleanParams.keyword = params.keyword.trim();
    }
    return api.get("/admin/integrations", { ...config, params: cleanParams });
  },

  /**
   * Endpoint 2: GET /api/admin/integrations/summary
   * KPI counters: total, active, inactive, failed.
   */
  getSummary: (config = {}) => {
    return api.get("/admin/integrations/summary", config);
  },

  /**
   * Endpoint 3: GET /api/admin/integrations/{id}
   * Fetch single integration details.
   * @param {number|string} id
   */
  getIntegrationById: (id, config = {}) => {
    const cleanId = String(id).trim();
    return api.get(`/admin/integrations/${cleanId}`, config);
  },

  /**
   * Endpoint 4: POST /api/admin/integrations
   * Add a new integration.
   * @param {Object} body - { name, category, description, webhookUrl, syncFrequency, status }
   */
  createIntegration: (body = {}, config = {}) => {
    const payload = {
      name: (body.name || "").trim(),
      category: body.category || "E-commerce",
      description: body.description || "",
      webhookUrl: body.webhookUrl !== undefined ? body.webhookUrl : (body.webhook || ""),
      syncFrequency: body.syncFrequency || body.frequency || "Every 30 minutes",
      status: body.status ? String(body.status).toUpperCase() : "INACTIVE",
    };
    return api.post("/admin/integrations", payload, config);
  },

  /**
   * Endpoint 5: PUT /api/admin/integrations/{id}
   * Edit integration configuration.
   * @param {number|string} id
   * @param {Object} body - { webhookUrl, syncFrequency, status, name, description, category }
   */
  updateIntegration: (id, body = {}, config = {}) => {
    const cleanId = String(id).trim();
    const payload = {};
    if (body.name !== undefined) payload.name = String(body.name).trim();
    if (body.category !== undefined) payload.category = body.category;
    if (body.description !== undefined) payload.description = body.description;
    if (body.webhookUrl !== undefined || body.webhook !== undefined) {
      payload.webhookUrl = body.webhookUrl !== undefined ? body.webhookUrl : body.webhook;
    }
    if (body.syncFrequency !== undefined || body.frequency !== undefined) {
      payload.syncFrequency = body.syncFrequency !== undefined ? body.syncFrequency : body.frequency;
    }
    if (body.status !== undefined) {
      payload.status = String(body.status).toUpperCase();
    }
    return api.put(`/admin/integrations/${cleanId}`, payload, config);
  },

  /**
   * Endpoint 6: PUT /api/admin/integrations/{id}/status
   * Activate / Deactivate / mark Failed.
   * @param {number|string} id
   * @param {string} status - "ACTIVE" | "INACTIVE" | "FAILED"
   */
  updateIntegrationStatus: (id, status, config = {}) => {
    const cleanId = String(id).trim();
    return api.put(
      `/admin/integrations/${cleanId}/status`,
      { status: String(status).toUpperCase() },
      config
    );
  },

  /**
   * Endpoint 7: DELETE /api/admin/integrations/{id}
   * Disconnect / delete an integration.
   * @param {number|string} id
   */
  deleteIntegration: (id, config = {}) => {
    const cleanId = String(id).trim();
    return api.delete(`/admin/integrations/${cleanId}`, config);
  },
};

export default adminIntegrationService;
