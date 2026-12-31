/**
 * Amihive Admin Payments API Service
 * Built on services/api.js (Axios instance with Bearer auth and response unwrapping)
 * Base URL: /api/admin/payments
 *
 * Implements the Amihive Admin Payments API Guide specification:
 * 1. GET  /api/admin/payments            -> Table + tabs + filters (status, method, gateway, dates)
 * 2. GET  /api/admin/payments/{id}       -> Payment details panel
 * 3. GET  /api/admin/payments/kpis       -> KPI cards
 * 4. PUT  /api/admin/payments/{id}/status -> Retry payment (PENDING), mark Success / Failed / Chargeback
 * 5. POST /api/admin/payments/{id}/refund -> Issue refund (row, details panel, bulk)
 * 6-11. /api/admin/payouts               -> Payout endpoints (optional)
 */

import api from "../auth/api";

/**
 * Extracts pure numeric ID from numeric or formatted string ("PAY-AMH1250" -> 1250, 12 -> 12)
 */
export function parseNumericId(val) {
  if (typeof val === "number" && !isNaN(val)) return val;
  if (!val) return null;
  const match = String(val).match(/\d+/);
  return match ? parseInt(match[0], 10) : val;
}

// ============================================================================
// ADMIN PAYMENTS ENDPOINTS
// ============================================================================

export const adminPaymentService = {
  /**
   * Endpoint 1: GET /api/admin/payments
   * Returns payments newest first as a plain array.
   * All filters are optional and can be combined (case-insensitive).
   *
   * @param {Object} [params]
   * @param {string} [params.status] - PENDING, SUCCESS, FAILED, REFUNDED, CHARGEBACK
   * @param {string} [params.method] - Payment method as stored (e.g. UPI, CARD)
   * @param {string} [params.gateway] - Gateway as stored (e.g. RAZORPAY)
   * @param {string} [params.fromDate] - YYYY-MM-DD (created on or after 00:00:00)
   * @param {string} [params.toDate] - YYYY-MM-DD (created up to 23:59:59)
   * @returns {Promise<Array>} Array of raw PaymentResponse objects
   */
  getPayments: (params = {}) => {
    return api.get("/admin/payments", { params });
  },

  getAllPayments: (params = {}) => {
    return api.get("/admin/payments", { params });
  },

  /**
   * Endpoint 2: GET /api/admin/payments/{id}
   * Returns one payment object by numeric ID.
   * Unknown ID returns 400 PAYMENT_ERROR with message "Payment not found".
   *
   * @param {number|string} id - Numeric payment ID (e.g. 12)
   * @returns {Promise<Object>} PaymentResponse object
   */
  getPaymentById: (id) => {
    const numericId = parseNumericId(id);
    return api.get(`/admin/payments/${numericId}`);
  },

  /**
   * Endpoint 3: GET /api/admin/payments/kpis
   * Totals over all payments (no date filter, no trend percentages).
   * Response:
   * {
   *   totalPayments: number,
   *   successfulPayments: number,
   *   refundedPayments: number,
   *   failedPayments: number,
   *   totalAmount: number,
   *   totalRefundAmount: number,
   *   averageTransactionValue: number,
   *   failureRate: number,
   *   totalCommission: number
   * }
   *
   * @returns {Promise<Object>} Payment KPI object
   */
  getPaymentKpis: () => {
    return api.get("/admin/payments/kpis");
  },

  /**
   * Endpoint 4: PUT /api/admin/payments/{id}/status
   * Changes payment status. Use PENDING for Retry, SUCCESS to mark paid,
   * FAILED with failureReason, CHARGEBACK for disputes.
   *
   * @param {number|string} id - Numeric payment ID
   * @param {Object} body - { status: string, failureReason?: string, transactionReference?: string }
   * @returns {Promise<Object>} Updated PaymentResponse
   */
  updatePaymentStatus: (id, body) => {
    const numericId = parseNumericId(id);
    return api.put(`/admin/payments/${numericId}/status`, body);
  },

  /**
   * Helper for Endpoint 4: Retry a failed payment (sets status to PENDING)
   *
   * @param {number|string} id - Numeric payment ID
   * @returns {Promise<Object>}
   */
  retryPayment: (id) => {
    const numericId = parseNumericId(id);
    return api.put(`/admin/payments/${numericId}/status`, { status: "PENDING" });
  },

  /**
   * Endpoint 5: POST /api/admin/payments/{id}/refund
   * Issues a refund on a SUCCESS payment.
   * For full refund, send refundAmount = payment.amount.
   *
   * @param {number|string} id - Numeric payment ID
   * @param {Object} body - { refundAmount: number, refundReason?: string }
   * @returns {Promise<Object>} Updated PaymentResponse
   */
  refundPayment: (id, body) => {
    const numericId = parseNumericId(id);
    return api.post(`/admin/payments/${numericId}/refund`, body);
  },

  /**
   * Bulk Refund: calls Endpoint 5 for each eligible SUCCESS payment
   *
   * @param {Array<Object>} paymentsList - Array of payment items
   * @param {string} [reason] - Refund reason
   * @returns {Promise<Array>} Results of all refund calls
   */
  bulkRefund: (paymentsList, reason = "Bulk refund requested by admin") => {
    const eligible = paymentsList.filter((p) => p.status === "Success" || p.rawStatus === "SUCCESS");
    const promises = eligible.map((p) => {
      const numericId = parseNumericId(p.rawId || p.id);
      return api.post(`/admin/payments/${numericId}/refund`, {
        refundAmount: Number(p.amount || 0),
        refundReason: reason,
      });
    });
    return Promise.all(promises);
  },

  /**
   * Bulk Retry: calls Endpoint 4 with status: PENDING for each FAILED payment
   *
   * @param {Array<Object>} paymentsList - Array of payment items
   * @returns {Promise<Array>} Results of all retry calls
   */
  bulkRetry: (paymentsList) => {
    const eligible = paymentsList.filter((p) => p.status === "Failed" || p.rawStatus === "FAILED");
    const promises = eligible.map((p) => {
      const numericId = parseNumericId(p.rawId || p.id);
      return api.put(`/admin/payments/${numericId}/status`, { status: "PENDING" });
    });
    return Promise.all(promises);
  },

  // ==========================================================================
  // PAYOUTS ENDPOINTS (Optional endpoints 6-11)
  // ==========================================================================

  getPayouts: (params = {}) => api.get("/admin/payouts", { params }),
  getPayoutById: (id) => api.get(`/admin/payouts/${parseNumericId(id)}`),
  createPayout: (body) => api.post("/admin/payouts", body),
  updatePayout: (id, body) => api.put(`/admin/payouts/${parseNumericId(id)}`, body),
  updatePayoutStatus: (id, status) =>
    api.put(`/admin/payouts/${parseNumericId(id)}/status`, { status }),
  deletePayout: (id) => api.delete(`/admin/payouts/${parseNumericId(id)}`),
};

// ============================================================================
// DATA MAPPERS (Backend PaymentResponse -> Frontend UI Payment)
// ============================================================================

/**
 * Maps a single backend PaymentResponse into the shape expected by PaymentsTable & details panel.
 */
export function dtoToPayment(dto, index = 0) {
  if (!dto) return null;

  const numericId = Number(dto.id ?? index + 1);
  const formattedId = `PAY-AMH${String(numericId).padStart(4, "0")}`;

  const numericOrderId = Number(dto.orderId ?? dto.orderNumber ?? numericId);
  const formattedOrderId = `#AMH${String(numericOrderId).padStart(4, "0")}`;

  // Standardize Status
  const rawStatus = String(dto.status || "PENDING").toUpperCase();
  let status = "Pending";
  if (rawStatus === "SUCCESS") status = "Success";
  else if (rawStatus === "FAILED") status = "Failed";
  else if (rawStatus === "REFUNDED") status = "Refunded";
  else if (rawStatus === "CHARGEBACK") status = "Chargeback";

  // Standardize Method for UI display
  const rawMethod = String(dto.paymentMethod || "UPI").toUpperCase();
  let method = "UPI";
  if (rawMethod.includes("CARD")) method = "Card";
  else if (rawMethod.includes("NET") || rawMethod.includes("BANK")) method = "Net Banking";
  else if (rawMethod.includes("WALLET") || rawMethod.includes("PAYTM")) method = "Wallet";
  else if (rawMethod.includes("COD") || rawMethod.includes("CASH")) method = "COD";

  // Standardize Gateway for UI display
  const rawGateway = String(dto.gateway || "RAZORPAY").toUpperCase();
  let gateway = dto.gateway || "Razorpay";
  if (rawGateway.includes("RAZORPAY")) gateway = "Razorpay";
  else if (rawGateway === "UPI") gateway = "UPI";
  else if (rawGateway.includes("PAYTM")) gateway = "Paytm";
  else if (rawGateway.includes("CASHFREE")) gateway = "Cashfree";
  else if (rawGateway.includes("STRIPE")) gateway = "Stripe";
  else if (rawGateway.includes("VISA") || rawGateway.includes("CARD")) gateway = "VISA •••• 4242";

  // Format Date and Time
  let date = "—";
  let time = "—";
  if (dto.createdAt) {
    try {
      const d = new Date(dto.createdAt);
      if (!isNaN(d.getTime())) {
        date = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
        time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
      }
    } catch {
      date = String(dto.createdAt);
    }
  }

  return {
    id: formattedId,
    rawId: numericId,
    numericId,
    orderId: formattedOrderId,
    rawOrderId: numericOrderId,
    customerId: dto.customerId || null,
    customer: dto.customerName || "Customer",
    email: dto.customerEmail || "",
    method,
    rawMethod,
    gateway,
    rawGateway,
    amount: Number(dto.amount ?? 0),
    status,
    rawStatus,
    date,
    time,
    reference: dto.transactionReference || `REF-${numericId}`,
    commissionRate: dto.commissionRate ?? 10.0,
    commissionAmount: dto.commissionAmount ?? 0,
    netAmount: dto.netAmount ?? Number(dto.amount ?? 0),
    failureReason: dto.failureReason || null,
    refundAmount: dto.refundAmount || null,
    refundReason: dto.refundReason || null,
    createdAt: dto.createdAt || null,
    paidAt: dto.paidAt || null,
    refundedAt: dto.refundedAt || null,
  };
}

/**
 * Calculates payment method distribution from loaded payments.
 */
export function calculatePaymentMethods(paymentsList = []) {
  if (!Array.isArray(paymentsList) || paymentsList.length === 0) {
    return [];
  }

  const counts = { UPI: 0, Card: 0, "Net Banking": 0, Wallet: 0, COD: 0, Others: 0 };
  paymentsList.forEach((p) => {
    if (Object.prototype.hasOwnProperty.call(counts, p.method)) {
      counts[p.method] += 1;
    } else {
      counts.Others += 1;
    }
  });

  const total = paymentsList.length;
  const colorMap = {
    UPI: "#176cec",
    Card: "#5acb87",
    "Net Banking": "#63c98a",
    Wallet: "#7d4ff2",
    COD: "#ff8a00",
    Others: "#9aa4b5",
  };

  return Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([label, count]) => {
      const pct = Math.round((count / total) * 100);
      return {
        label,
        value: `${pct}% (${count})`,
        count,
        percentage: pct,
        color: colorMap[label] || "#9aa4b5",
      };
    });
}

/**
 * Calculates gateway distribution from loaded payments.
 */
export function calculateGateways(paymentsList = []) {
  if (!Array.isArray(paymentsList) || paymentsList.length === 0) {
    return [];
  }

  const counts = {};
  paymentsList.forEach((p) => {
    const g = p.gateway || "Razorpay";
    counts[g] = (counts[g] || 0) + 1;
  });

  const total = paymentsList.length;
  const colorMap = {
    Razorpay: "#176cec",
    UPI: "#17a45b",
    Paytm: "#7d4ff2",
    Cashfree: "#ff7a00",
    Stripe: "#e5484d",
  };

  return Object.entries(counts).map(([name, count]) => {
    const pct = ((count / total) * 100).toFixed(1);
    return {
      name,
      count: count.toLocaleString("en-IN"),
      percent: `${pct}%`,
      width: `${Math.min(100, Math.max(10, Math.round(Number(pct))))}%`,
      color: colorMap[name] || "#176cec",
    };
  });
}

export default adminPaymentService;
