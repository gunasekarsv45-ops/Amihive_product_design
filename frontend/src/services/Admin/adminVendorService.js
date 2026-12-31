import api, { ORIGIN } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Vendors API Service
 * ============================================================================
 * Endpoints for managing procurement vendors.
 * - GET    /api/admin/vendors
 * - GET    /api/admin/vendors/{id}
 * - POST   /api/admin/vendors
 * - PUT    /api/admin/vendors/{id}
 * - PATCH  /api/admin/vendors/{id}/status
 * - DELETE /api/admin/vendors/{id}
 */

export const formatVendorDate = (isoStr) => {
  if (!isoStr) return "—";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return String(isoStr);
  }
};

export const adminVendorService = {
  /**
   * 1. GET ALL VENDORS (with optional search, status, pagination)
   * Endpoint: GET /api/admin/vendors
   */
  getVendors: (params = {}, config = {}) => {
    return api.get("/admin/vendors", {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * 2. GET SINGLE VENDOR BY ID
   * Endpoint: GET /api/admin/vendors/{id}
   */
  getVendorById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/vendors/${cleanId}`, config);
  },

  /**
   * 3. CREATE VENDOR
   * Endpoint: POST /api/admin/vendors
   * Body: { name, contactPerson, email, phone, address, city, state, pincode, gstNumber, paymentTerms, status, notes }
   */
  createVendor: (payload) => {
    return api.post("/admin/vendors", payload);
  },

  /**
   * 4. UPDATE VENDOR
   * Endpoint: PUT /api/admin/vendors/{id}
   */
  updateVendor: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/vendors/${cleanId}`, payload);
  },

  /**
   * 5. CHANGE VENDOR STATUS
   * Endpoint: PATCH /api/admin/vendors/{id}/status
   * Body: { status: "ACTIVE" | "INACTIVE" }
   */
  updateStatus: (id, status) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.patch(`/admin/vendors/${cleanId}/status`, { status });
  },

  /**
   * 6. DELETE VENDOR
   * Endpoint: DELETE /api/admin/vendors/{id}
   * If vendor has POs, backend returns 409 Conflict.
   */
  deleteVendor: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/vendors/${cleanId}`);
  },
};

export default adminVendorService;
