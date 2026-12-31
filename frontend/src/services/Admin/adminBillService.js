import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Procurement Bills API Service
 * ============================================================================
 * Endpoints for auto-generated bills from Purchase Order receipts.
 * - GET   /api/admin/bills
 * - GET   /api/admin/bills/{id}
 * - PATCH /api/admin/bills/{id}/payment-status
 * - POST  /api/admin/bills/{id}/send-mail
 */

export const formatBillDate = (dateStr) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return String(dateStr);
  }
};

export const adminBillService = {
  /**
   * 1. GET ALL BILLS (with optional vendorId, purchaseOrderId, paymentStatus)
   * Endpoint: GET /api/admin/bills
   */
  getBills: (params = {}, config = {}) => {
    return api.get("/admin/bills", {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * 2. GET SINGLE BILL BY ID (with line items & payment terms)
   * Endpoint: GET /api/admin/bills/{id}
   */
  getBillById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/bills/${cleanId}`, config);
  },

  /**
   * 3. MARK A BILL PENDING / COMPLETED (manual)
   * Endpoint: PATCH /api/admin/bills/{id}/payment-status
   * Body: { paymentStatus: "UNPAID" | "PAID" }
   *   UNPAID = Pending, PAID = Completed (shown in the UI)
   */
  updatePaymentStatus: (id, paymentStatus) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.patch(`/admin/bills/${cleanId}/payment-status`, { paymentStatus });
  },

  /**
   * 4. MAIL THE BILL TO THE VENDOR
   * Endpoint: POST /api/admin/bills/{id}/send-mail
   * The mail lists billed items and, when there are defective units,
   * the items returned to the vendor. Returns the updated Bill.
   */
  sendMail: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.post(`/admin/bills/${cleanId}/send-mail`);
  },
};

export default adminBillService;