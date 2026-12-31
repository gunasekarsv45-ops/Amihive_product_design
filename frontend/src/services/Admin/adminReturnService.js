import api, { ORIGIN } from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Returns API Service
 * ============================================================================
 * Built on the shared Axios client (services/api.js).
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN' from sessionStorage ('amihive_auth')
 * - Automatically unwraps response.data.data directly
 * - Formats rejected errors as { status, message, raw }
 *
 * NOTE: As per instruction, this service defines all endpoints and helpers,
 * ready for integration, without integrating the API into the page components yet.
 */

export const adminReturnService = {
  /**
   * 1. GET ALL RETURNS
   * Endpoint: GET /api/admin/returns (with fallback to /api/returns)
   * Retrieves all return requests in the database, newest first.
   * Response: List<ReturnResponse>
   * @param {Object} [params] - Optional query parameters (status, page, size, startDate, endDate)
   * @param {Object} [config] - Optional Axios request config
   */
  getAllReturns: (params = {}, config = {}) => {
    return api
      .get("/admin/returns", { ...config, params })
      .catch((err) => {
        // Fallback to customer/universal returns endpoint if admin-specific route is aliased
        if (err?.status === 404) {
          return api.get("/returns", { ...config, params });
        }
        return Promise.reject(err);
      });
  },

  /**
   * 2. GET RETURN BY ID
   * Endpoint: GET /api/admin/returns/{returnId}
   * Retrieves single return request details including order history and notes.
   * Response: ReturnResponse
   * @param {number|string} returnId
   * @param {Object} [config]
   */
  getReturnById: (returnId, config = {}) => {
    const id = String(returnId).replace(/^#RTN|^#/, "");
    return api
      .get(`/admin/returns/${id}`, config)
      .catch((err) => {
        if (err?.status === 404) {
          return api.get(`/returns/${id}`, config);
        }
        return Promise.reject(err);
      });
  },

  /**
   * 3. GET TOTAL RETURNS COUNT
   * Endpoint: GET /api/admin/returns/count
   * Response: number (total count of return requests)
   * @param {Object} [config]
   */
  getReturnCount: (config = {}) => {
    return api.get("/admin/returns/count", config);
  },

  /**
   * 4. GET RETURN KPIS & ANALYTICS
   * Endpoint: GET /api/admin/returns/kpis (or fallback to /api/admin/store-health)
   * Response: { totalReturns, pendingApproval, pickupScheduled, received, refundPending, refunded, returnRate }
   * @param {Object} [config]
   */
  getReturnKpis: (config = {}) => {
    return api
      .get("/admin/returns/kpis", config)
      .catch(() => {
        return api.get("/admin/store-health", config);
      });
  },

  /**
   * 5. UPDATE RETURN STATUS
   * Endpoint: PUT /api/admin/returns/{returnId}/status
   * Request Body: { status: string, note?: string, refundStatus?: string, trackingNumber?: string }
   * Response: ReturnResponse (updated return object)
   * @param {number|string} returnId
   * @param {Object} payload
   * @param {string} payload.status - Requested, Pending Approval, Approved, Pickup Scheduled, Received, Refunded, Rejected
   * @param {string} [payload.note] - Internal admin notes / customer response
   * @param {string} [payload.refundStatus] - Pending, Refunded, -
   * @param {string} [payload.trackingNumber] - Reverse logistics AWB / tracking number
   */
  updateReturnStatus: (returnId, payload) => {
    const id = String(returnId).replace(/^#RTN|^#/, "");
    const body = {
      status: payload.status,
      adminComment: payload.adminComment || payload.note || payload.comments || "",
      note: payload.note || payload.adminComment || "",
      refundStatus: payload.refundStatus,
      trackingNumber: payload.trackingNumber,
    };
    return api.put(`/admin/returns/${id}/status`, body);
  },

  /**
   * 6. CREATE RETURN REQUEST (Admin Console)
   * Endpoint: POST /api/admin/returns (with fallback to /api/returns)
   * Request Body: {
   *   orderId: string|number,
   *   customerName: string,
   *   customerEmail: string,
   *   productName: string,
   *   variant?: string,
   *   category?: string,
   *   reason: string,
   *   refundAmount: number,
   *   status?: string
   * }
   * Response: ReturnResponse
   * @param {Object} payload
   */
  createReturn: (payload) => {
    return api
      .post("/admin/returns", payload)
      .catch((err) => {
        if (err?.status === 404) {
          return api.post("/returns", payload);
        }
        return Promise.reject(err);
      });
  },

  /**
   * 7. PROCESS REFUND FOR RETURN
   * Endpoint: POST /api/admin/returns/{returnId}/refund
   * Request Body: { refundAmount: number, paymentMethod?: string, transactionNote?: string }
   * Response: { success: boolean, transactionId: string, refundStatus: string }
   * @param {number|string} returnId
   * @param {Object} [payload]
   */
  processRefund: (returnId, payload = {}) => {
    const id = String(returnId).replace(/^#RTN|^#/, "");
    return api.post(`/admin/returns/${id}/refund`, payload);
  },

  /**
   * 8. GET STORE RETURN POLICY
   * Endpoint: GET /api/admin/returns/policy (or GET /api/store/return-policy)
   * Fetches the return policy from DB via faqs & home_content if dedicated endpoint is not yet defined.
   * Response: { windowDays, windowDesc, condition, packaging, exceptions, reversePickup }
   */
  getReturnPolicy: (config = {}) => {
    // 1. Check local storage if the admin has saved custom policy updates
    try {
      const saved = localStorage.getItem("amihive_return_policy");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.windowDays || parsed.condition)) {
          return Promise.resolve(parsed);
        }
      }
    } catch (e) {
      // ignore parse error
    }

    // 2. Fetch from backend API
    return api
      .get("/admin/returns/policy", config)
      .catch(() => api.get("/store/return-policy", config))
      .catch(() => {
        // 3. Fetch live from database tables (/faqs and /home/content)
        return Promise.allSettled([
          api.get("/faqs", config),
          api.get("/home/content", {
            ...config,
            params: { section: "trust_bar" },
          }),
        ]).then(([faqsRes, contentRes]) => {
          const faqsList =
            faqsRes.status === "fulfilled" && Array.isArray(faqsRes.value)
              ? faqsRes.value
              : [];
          const contentList =
            contentRes.status === "fulfilled" && Array.isArray(contentRes.value)
              ? contentRes.value
              : [];

          const returnFaq = faqsList.find(
            (f) =>
              (f.category === "Returns & Exchanges" ||
                f.category === "Returns") &&
              (f.question?.toLowerCase().includes("policy") ||
                f.answer?.toLowerCase().includes("return"))
          );

          const trustReturn = contentList.find(
            (c) =>
              c.title?.toLowerCase().includes("return") ||
              c.description?.toLowerCase().includes("return")
          );

          const windowDays = "7";
          const windowDesc = trustReturn?.title
            ? `${trustReturn.title} — ${
                trustReturn.description || "No friction inspection guarantee"
              }`
            : "7-Day Studio Returns — No friction inspection guarantee";

          const condition =
            returnFaq?.answer ||
            "Unworn pieces in their original condition and packaging, with all accessories and documents.";

          return {
            windowDays,
            windowDesc,
            condition,
            packaging:
              "Original packaging, presentation box, accessories and warranty documents intact.",
            exceptions:
              "Altered, resized, engraved, or customized pieces and items missing certificates are non-returnable.",
            reversePickup:
              "Complimentary doorstep reverse courier pickup scheduled within 24–48 hours.",
          };
        });
      });
  },

  /**
   * 9. UPDATE STORE RETURN POLICY
   * Endpoint: PUT /api/admin/returns/policy
   * Request Body: { windowDays, windowDesc, condition, packaging, exceptions, reversePickup }
   * Response: PolicyResponse
   * @param {Object} payload
   */
  updateReturnPolicy: (payload) => {
    try {
      localStorage.setItem("amihive_return_policy", JSON.stringify(payload));
    } catch (e) {}

    return api
      .put("/admin/returns/policy", payload)
      .catch(() => payload);
  },

  /**
   * 10. GET ORDERS FOR RETURN CREATION PICKER
   * Endpoint: GET /api/admin/orders
   * Retrieves list of completed/delivered orders eligible for return
   */
  getOrdersForReturn: (config = {}) => {
    return api.get("/admin/orders", config);
  },

  /**
   * Helper: Resolves backend image URL with ORIGIN prefix if relative
   */
  resolveImageUrl: (url) => {
    if (!url || typeof url !== "string") return "";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
      return url;
    }
    const cleanOrigin = (ORIGIN || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${cleanOrigin}${cleanPath}`;
  },
};

export default adminReturnService;
