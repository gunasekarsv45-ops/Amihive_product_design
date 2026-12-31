import api from "../auth/api";

/**
 * Checkout API Service (Amihive Backend - Checkout and Help & FAQ API Guide Part 1)
 * Base URL: http://localhost:8080/api
 *
 * Endpoints:
 * 1. GET  /api/addresses/me               -> Customer's address list (default address first)
 * 2. POST /api/addresses                  -> Create new address (Body: AddressDTO)
 * 3. GET  /api/cart?coupon=CODE           -> Full cart with totals, discounts & line issues
 * 4. POST /api/checkout                   -> Place order (Body: { addressId, paymentMethod, couponCode })
 * 5. POST /api/payments                   -> Initiate/process payment for order (Body: { orderId, paymentMethod, gateway, transactionReference })
 * 6. GET  /api/payments/{id}              -> Get payment details by payment ID (re-check status)
 * 7. GET  /api/cart/count                 -> Refresh header cart badge count
 * 8. GET  /api/offers                     -> Public active offers / coupon list (plain array)
 */
export const checkoutService = {
  /**
   * Endpoint 1: GET /api/addresses/me
   * Fetches saved customer addresses with default address prioritized.
   */
  getAddresses: (config = {}) => {
    return api.get("/addresses/me", config).catch(() => {
      return api.get("/addresses", config);
    });
  },

  /**
   * Endpoint 2: POST /api/addresses
   * Creates a new delivery address.
   * Body: { fullName, mobile, address, addressLine2, city, state, pincode, addressType, defaultAddress }
   */
  createAddress: (payload, config = {}) => {
    return api.post("/addresses", payload, config);
  },

  /**
   * Endpoint 3: GET /api/cart?coupon=CODE
   * Retrieves live cart items and financial summary for the checkout review step.
   */
  getCartSummary: (couponCode = null, config = {}) => {
    const params = {};
    if (couponCode && typeof couponCode === "string" && couponCode.trim().length > 0) {
      params.coupon = couponCode.trim();
    }
    return api.get("/cart", {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * Endpoint 4: POST /api/checkout
   * Places an order from the user's cart.
   * Body: { addressId: number, paymentMethod: string, couponCode: string | null }
   * Response: Checkout response (orderId, orderNumber, orderStatus, paymentStatus, totalAmount, etc.)
   */
  placeOrder: (payload, config = {}) => {
    const body = {
      addressId: Number(payload.addressId),
      paymentMethod: String(payload.paymentMethod || "UPI").toUpperCase(),
      couponCode: payload.couponCode ? String(payload.couponCode).trim() : null,
    };
    return api.post("/checkout", body, config);
  },

  /**
   * Endpoint 5: POST /api/payments
   * Initiates payment for an placed order.
   * Body: { orderId: number, paymentMethod: string, gateway?: string, transactionReference?: string }
   */
  createPayment: (payload, config = {}) => {
    const body = {
      orderId: Number(payload.orderId),
      paymentMethod: String(payload.paymentMethod || "UPI").toUpperCase(),
      gateway: payload.gateway || "MANUAL",
      transactionReference: payload.transactionReference || null,
    };
    return api.post("/payments", body, config);
  },

  /**
   * Endpoint 6: GET /api/payments/{id}
   * Retrieves payment details by transaction ID.
   */
  getPaymentById: (paymentId, config = {}) => {
    return api.get(`/payments/${paymentId}`, config);
  },

  /**
   * Endpoint 7: GET /api/cart/count
   * Retrieves live item count in cart to refresh global badges.
   */
  getCartCount: (config = {}) => {
    return api.get("/cart/count", config);
  },

  /**
   * Endpoint 8: GET /api/offers
   * Public endpoint returning active offers without response wrapper.
   */
  getOffers: (config = {}) => {
    return api.get("/offers", config);
  },
};

export default checkoutService;
