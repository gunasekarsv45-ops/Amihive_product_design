import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Customer Segments API Service
 * ============================================================================
 * Built on the shared Axios client (services/api.js).
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN' from sessionStorage
 * - Automatically unwraps response.data.data directly
 * - Formats rejected errors as { status, message, name, code, raw }
 *
 * NOTE: As per instruction, this service defines all 16 endpoints and DTO mappers,
 * ready for integration, without integrating the API into the page yet.
 */

export const formatSegmentDate = (isoStr) => {
  if (!isoStr) return "-";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};

export const formatSegmentTime = (isoStr) => {
  if (!isoStr) return "";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
};

export const mapSegmentResponse = (dto) => {
  if (!dto) return null;
  const isSystem = String(dto.type || "").toUpperCase() === "SYSTEM" || dto.id == null;
  const rawId = typeof dto.id === "number" ? dto.id : Number(dto.id) || null;
  const safeName = dto.name || "Unnamed Segment";
  const clientId = isSystem
    ? `system-${safeName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
    : rawId;

  const custCount = dto.customerCount != null ? Number(dto.customerCount) : 0;
  const numShare = dto.share != null ? Number(dto.share) : 0;
  const numRevenue = dto.revenue != null ? Number(dto.revenue) : 0;
  const numOpenRate = dto.openRate != null ? Number(dto.openRate) : 0;

  // Type formatted as Custom / System
  const mappedType = isSystem ? "System" : "Custom";

  // Status formatted as Active / Inactive
  const mappedStatus = String(dto.status || "").toUpperCase() === "INACTIVE" ? "Inactive" : "Active";

  // System segments have no real created/updated date
  const createdOn = isSystem ? "-" : formatSegmentDate(dto.createdAt);
  const createdTime = isSystem ? "" : formatSegmentTime(dto.createdAt);
  const updatedOn = isSystem ? "-" : formatSegmentDate(dto.updatedAt);
  const updatedTime = isSystem ? "" : formatSegmentTime(dto.updatedAt);

  return {
    id: clientId,
    apiId: isSystem ? null : rawId,
    isSystem,
    name: safeName,
    description: dto.description || "",
    type: mappedType,
    status: mappedStatus,
    criteria: dto.criteria || "",
    conditions: dto.criteria ? [dto.criteria] : [],
    customers: custCount,
    share: `${numShare.toFixed(1)}% of total`,
    rawShare: numShare,
    icon: (dto.icon || "vip").toLowerCase(),
    createdOn,
    createdTime,
    rawCreatedAt: dto.createdAt || null,
    updatedOn,
    updatedTime,
    rawUpdatedAt: dto.updatedAt || null,
    openRate: `${numOpenRate.toFixed(1)}%`,
    rawOpenRate: numOpenRate,
    revenue: numRevenue,
    revenueFormatted: `₹${numRevenue.toLocaleString("en-IN")}`,
    growthPercentage: dto.growthPercentage != null ? Number(dto.growthPercentage) : 0,
    campaignsSent: dto.campaignsSent != null ? Number(dto.campaignsSent) : 0,
  };
};

export const adminSegmentService = {
  /**
   * 1. GET ALL SEGMENTS (Optional search / filter)
   * Endpoint: GET /api/admin/segments
   * Query Params: keyword?, type?, status?
   * Response: List<SegmentResponse>
   */
  getAllSegments: (params = {}, config = {}) => {
    return api.get("/admin/segments", { ...config, params });
  },

  getSegments: (params = {}, config = {}) => {
    return api.get("/admin/segments", { ...config, params });
  },

  /**
   * 2. GET PAGED SEGMENTS
   * Endpoint: GET /api/admin/segments/paged
   * Query Params: page, size, keyword?, type?, status?
   * Response: { content: List<SegmentResponse>, page, size, totalElements, totalPages }
   */
  getPagedSegments: (params = { page: 0, size: 10 }, config = {}) => {
    return api.get("/admin/segments/paged", { ...config, params });
  },

  /**
   * 3. GET SINGLE SEGMENT BY ID
   * Endpoint: GET /api/admin/segments/{id}
   * Response: SegmentResponse
   */
  getSegmentById: (id, config = {}) => {
    return api.get(`/admin/segments/${id}`, config);
  },

  /**
   * 4. CREATE SEGMENT
   * Endpoint: POST /api/admin/segments
   * Request Body: SegmentRequest { name, description, criteria, status, estimatedCustomers, icon }
   * Response: SegmentResponse
   */
  createSegment: (payload) => {
    return api.post("/admin/segments", payload);
  },

  /**
   * 5. UPDATE SEGMENT
   * Endpoint: PUT /api/admin/segments/{id}
   * Request Body: SegmentRequest
   * Response: SegmentResponse
   */
  updateSegment: (id, payload) => {
    return api.put(`/admin/segments/${id}`, payload);
  },

  /**
   * 6. UPDATE SEGMENT STATUS
   * Endpoint: PUT /api/admin/segments/{id}/status
   * Request Body: { status: "Active" | "Inactive" }
   * Response: SegmentResponse
   */
  updateSegmentStatus: (id, status) => {
    return api.put(`/admin/segments/${id}/status`, { status });
  },

  /**
   * 7. DELETE SEGMENT
   * Endpoint: DELETE /api/admin/segments/{id}
   * Response: { success: true, message: "Segment deleted successfully" }
   */
  deleteSegment: (id) => {
    return api.delete(`/admin/segments/${id}`);
  },

  /**
   * 8. GET SEGMENT KPIS
   * Endpoint: GET /api/admin/segments/kpis
   * Response: SegmentKpiResponse {
   *   totalSegments: number,
   *   activeSegments: number,
   *   totalCustomers: number,
   *   avgSegmentSize: number,
   *   campaignsSent: number
   * }
   */
  getSegmentKpis: (config = {}) => {
    return api.get("/admin/segments/kpis", config);
  },

  /**
   * 9. GET SEGMENT ANALYTICS OVERVIEW
   * Endpoint: GET /api/admin/segments/analytics/overview
   * Response: SegmentOverviewResponse {
   *   totalSegments: number,
   *   customerBase: number,
   *   averageShare: number,
   *   segments: List<SegmentAnalyticsResponse>
   * }
   */
  getSegmentOverview: (config = {}) => {
    return api.get("/admin/segments/analytics/overview", config);
  },

  /**
   * 10. GET TOP PERFORMING SEGMENTS
   * Endpoint: GET /api/admin/segments/analytics/top-performing
   * Response: List<TopPerformingSegmentResponse> [
   *   { rank, segmentId, segmentName, customerCount, openRate, revenue, growthPercentage, campaignsSent }
   * ]
   */
  getTopPerformingSegments: (config = {}) => {
    return api.get("/admin/segments/analytics/top-performing", config);
  },

  /**
   * 11. GET RECENT SEGMENT ACTIVITIES (AUDIT LOG)
   * Endpoint: GET /api/admin/segments/activities
   * Response: List<SegmentActivityResponse> [
   *   { id, segmentId, segmentName, action, description, performedBy, createdAt }
   * ]
   */
  getActivities: (config = {}) => {
    return api.get("/admin/segments/activities", config);
  },

  /**
   * 12. GET ACTIVITIES FOR A SPECIFIC SEGMENT
   * Endpoint: GET /api/admin/segments/{id}/activities
   * Response: List<SegmentActivityResponse>
   */
  getSegmentActivities: (id, config = {}) => {
    return api.get(`/admin/segments/${id}/activities`, config);
  },

  /**
   * 13. CREATE CAMPAIGN FOR SEGMENT
   * Endpoint: POST /api/admin/segments/campaigns
   * Request Body: CampaignRequest
   * Response: CampaignResponse
   */
  createCampaign: (payload) => {
    return api.post("/admin/segments/campaigns", payload);
  },

  /**
   * 14. GET ALL CAMPAIGNS
   * Endpoint: GET /api/admin/segments/campaigns
   * Response: List<CampaignResponse>
   */
  getCampaigns: (config = {}) => {
    return api.get("/admin/segments/campaigns", config);
  },

  /**
   * 15. SEND CAMPAIGN
   * Endpoint: PUT /api/admin/segments/campaigns/{campaignId}/send
   * Response: CampaignResponse
   */
  sendCampaign: (campaignId) => {
    return api.put(`/admin/segments/campaigns/${campaignId}/send`);
  },

  /**
   * 16. RECORD CAMPAIGN OPEN
   * Endpoint: PUT /api/admin/segments/campaigns/{campaignId}/open
   * Response: CampaignResponse
   */
  recordCampaignOpen: (campaignId) => {
    return api.put(`/admin/segments/campaigns/${campaignId}/open`);
  },

  mapSegment: mapSegmentResponse,
};

export default adminSegmentService;
