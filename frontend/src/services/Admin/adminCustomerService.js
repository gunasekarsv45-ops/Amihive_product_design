import api, { ORIGIN } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Customers API Service
 * ============================================================================
 * Built on the shared Axios client (services/api.js).
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN' from sessionStorage ('amihive_auth')
 * - Automatically unwraps response.data.data directly
 * - Formats rejected errors as { status, message, name, code, raw }
 *
 * NOTE: As per instruction, this service defines all endpoints and helpers,
 * ready for integration, without integrating the API into the page yet.
 */

export const formatCustomerDate = (isoStr) => {
  if (!isoStr) return "-";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};

export const formatRelativeTime = (isoStr) => {
  if (!isoStr) return "-";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "-";
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    if (diffMs < 0) return "Just now";
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays}d ago`;
    return formatCustomerDate(isoStr);
  } catch {
    return "-";
  }
};

export const getCustomerInitials = (name) => {
  if (!name || typeof name !== "string") return "CU";
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export const mapCustomerResponse = (dto) => {
  if (!dto) return null;
  const rawId = dto.id != null ? (typeof dto.id === "number" ? dto.id : Number(String(dto.id).replace(/^[^\d]+/, "")) || dto.id) : null;
  const numSpent = typeof dto.spent === "number" ? dto.spent : Number(dto.spent) || 0;

  return {
    id: rawId,
    name: dto.name || "Unnamed Customer",
    email: dto.email || "",
    phone: dto.phone || "",
    address: dto.address || "",
    city: dto.city || "",
    pincode: dto.pincode || "",
    country: dto.country || "India",
    segment: dto.segment || "New",
    orders: dto.orders != null ? Number(dto.orders) : 0,
    spent: numSpent,
    spentFormatted: `₹${numSpent.toLocaleString("en-IN")}`,
    joined: formatCustomerDate(dto.joined),
    rawJoined: dto.joined || null,
    last: dto.lastOrder ? formatCustomerDate(dto.lastOrder) : "-",
    rawLastOrder: dto.lastOrder || null,
    status: dto.status === "Inactive" ? "Inactive" : "Active",
    avatar: getCustomerInitials(dto.name),
  };
};

export const adminCustomerService = {
  /**
   * 1. GET ALL CUSTOMERS
   * Endpoint: GET /api/admin/customers
   * Optional Search Param: keyword
   * Response: List<CustomerResponse>
   * @param {string} [keyword]
   * @param {Object} [config]
   */
  getAllCustomers: (keyword = "", config = {}) => {
    const params = keyword ? { keyword, ...(config.params || {}) } : config.params;
    return api.get("/admin/customers", { ...config, params });
  },

  getCustomers: (keyword = "", config = {}) => {
    const params = keyword ? { keyword, ...(config.params || {}) } : config.params;
    return api.get("/admin/customers", { ...config, params });
  },

  /**
   * 2. GET SINGLE CUSTOMER BY ID
   * Endpoint: GET /api/admin/customers/{id}
   * Response: CustomerResponse
   * @param {number|string} id
   * @param {Object} [config]
   */
  getCustomerById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/customers/${cleanId}`, config);
  },

  /**
   * 3. CREATE CUSTOMER
   * Endpoint: POST /api/admin/customers
   * Request Body: CustomerRequest {
   *   name: string,
   *   email: string,
   *   phone?: string,
   *   address?: string,
   *   city?: string,
   *   pincode?: string,
   *   country?: string,
   *   segment?: string
   * }
   * Response: CustomerResponse (HTTP 201)
   * @param {Object} payload
   */
  createCustomer: (payload) => {
    return api.post("/admin/customers", payload);
  },

  /**
   * 4. UPDATE CUSTOMER
   * Endpoint: PUT /api/admin/customers/{id}
   * Request Body: CustomerRequest
   * Response: CustomerResponse
   * @param {number|string} id
   * @param {Object} payload
   */
  updateCustomer: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/customers/${cleanId}`, payload);
  },

  /**
   * 5. DELETE CUSTOMER (Soft Delete)
   * Endpoint: DELETE /api/admin/customers/{id}
   * Response: { success: boolean, message: string }
   * @param {number|string} id
   */
  deleteCustomer: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/customers/${cleanId}`);
  },

  /**
   * 6. BLOCK CUSTOMER (Set Inactive)
   * Endpoint: PUT /api/admin/customers/{id}/block
   * Response: CustomerResponse (status = "Inactive")
   * @param {number|string} id
   */
  blockCustomer: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/customers/${cleanId}/block`);
  },

  /**
   * 7. UNBLOCK CUSTOMER (Set Active)
   * Endpoint: PUT /api/admin/customers/{id}/unblock
   * Response: CustomerResponse (status = "Active")
   * @param {number|string} id
   */
  unblockCustomer: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/customers/${cleanId}/unblock`);
  },

  /**
   * 8. GET SEGMENT COUNTS
   * Endpoint: GET /api/admin/customers/segments
   * Response: List<CustomerSegmentCountResponse> [ { segment: string, count: number } ]
   * @param {Object} [config]
   */
  getSegmentCounts: (config = {}) => {
    return api.get("/admin/customers/segments", config);
  },

  /**
   * 9. GET RECENT SIGNUPS
   * Endpoint: GET /api/admin/customers/recent-signups?limit={limit}
   * Response: List<RecentSignupResponse> [ { id, name, email, phone, joined } ]
   * @param {number} [limit=10]
   * @param {Object} [config]
   */
  getRecentSignups: (limit = 10, config = {}) => {
    return api.get("/admin/customers/recent-signups", {
      ...config,
      params: { limit, ...(config.params || {}) },
    });
  },

  /**
   * 10. GET CUSTOMERS BY LOCATION
   * Endpoint: GET /api/admin/customers/by-location
   * Response: List<CustomerLocationResponse> [ { country: string, count: number, percentage: number } ]
   * @param {Object} [config]
   */
  getCustomersByLocation: (config = {}) => {
    return api.get("/admin/customers/by-location", config);
  },

  /**
   * 11. GET CUSTOMER KPIS
   * Endpoint: GET /api/admin/customers/kpis
   * Response: CustomerKpiResponse {
   *   totalCustomers: number,
   *   activeCustomers: number,
   *   newCustomersLast30Days: number,
   *   avgCustomerSpend: number,
   *   openSupportTickets: number
   * }
   * @param {Object} [config]
   */
  getCustomerKpis: (config = {}) => {
    return api.get("/admin/customers/kpis", config);
  },

  mapCustomer: mapCustomerResponse,
};

export default adminCustomerService;
