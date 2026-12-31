import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Purchase Orders API Service
 * ============================================================================
 * Endpoints for managing procurement purchase orders, mail dispatch & receiving.
 * - POST   /api/admin/purchase-orders
 * - GET    /api/admin/purchase-orders
 * - GET    /api/admin/purchase-orders/{id}
 * - POST   /api/admin/purchase-orders/{id}/send-mail
 * - POST   /api/admin/purchase-orders/{id}/receive
 */

export const formatPODate = (dateStr) => {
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

export const adminPurchaseOrderService = {
  /**
   * 1. GET ALL PURCHASE ORDERS (with optional vendorId, status)
   * Endpoint: GET /api/admin/purchase-orders
   */
  getPurchaseOrders: (params = {}, config = {}) => {
    return api.get("/admin/purchase-orders", {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * 2. GET SINGLE PURCHASE ORDER BY ID (with line items)
   * Endpoint: GET /api/admin/purchase-orders/{id}
   * Items include: id, orderedQty, receivedQty, returnedQty, acceptedQty, pendingQty,
   * unitPrice (null until the line is received).
   */
  getPurchaseOrderById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/purchase-orders/${cleanId}`, config);
  },

  /**
   * 3. CREATE PURCHASE ORDER
   * Endpoint: POST /api/admin/purchase-orders
   * Body: { vendorId, expectedDate, notes, items: [{ productId, orderedQty }] }
   * No price is sent. Prices are entered when the goods are received.
   */
  createPurchaseOrder: (payload) => {
    return api.post("/admin/purchase-orders", payload);
  },

  /**
   * 4. SEND PURCHASE ORDER EMAIL TO VENDOR
   * Endpoint: POST /api/admin/purchase-orders/{id}/send-mail
   * Sets status to SENT and records mailSent=true
   */
  sendMail: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.post(`/admin/purchase-orders/${cleanId}/send-mail`);
  },

  /**
   * 5. RECEIVE GOODS & AUTO-GENERATE BILL
   * Endpoint: POST /api/admin/purchase-orders/{id}/receive
   * Body: { items: [{ itemId | productId, receivedQty, defectiveQty,
   *                   unitPrice, mrp, sellingPrice }] }
   *   receivedQty  = units delivered (good + defective)
   *   defectiveQty = defective units (not billed, not stocked, returned to vendor)
   *   unitPrice    = vendor's price per unit (used for the bill)
   *   mrp, sellingPrice = set by the admin; saved on the product
   * Returns: { purchaseOrder, bill }
   */
  receiveGoods: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.post(`/admin/purchase-orders/${cleanId}/receive`, payload);
  },
};

export default adminPurchaseOrderService;