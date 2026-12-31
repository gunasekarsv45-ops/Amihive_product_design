import api from "../auth/api";

/**
 * 3.7 Coupons and Rewards API Service
 * Standard Axios HTTP methods returning Promises.
 * 
 * Endpoints:
 * 1. GET /api/offers
 *    Active offers (public, no token needed) -> OfferResponse[]
 * 2. GET /api/offers/{id}
 *    One offer by ID
 * 3. GET /api/offers/product/{productId}
 *    Offers applicable on a specific product
 * 4. GET /api/cart?coupon=CODE
 *    Apply coupon code through cart and validate rules
 */
export const couponService = {
  /**
   * Helper: Maps backend Offer entity/response to UI coupon card format
   */
  mapOfferToCoupon: (offer) => {
    if (!offer) return null;
    const code = offer.code || offer.couponCode || offer.promoCode || `OFFER${offer.id || ''}`;
    let title = offer.title || offer.name || '';
    if (!title) {
      if (offer.discountValue) {
        title = `${offer.discountValue}${offer.discountType === 'PERCENT' || offer.type === 'Percentage' ? '% off' : ' off'}`;
      } else {
        title = 'Special Offer';
      }
    }
    const minOrderVal = offer.minOrder || offer.minOrderValue || offer.minimumOrderValue;
    const text =
      offer.description ||
      offer.text ||
      (minOrderVal ? `On orders above ₹${Number(minOrderVal).toLocaleString('en-IN')}` : 'Apply code at checkout.');

    let expiry = offer.expiry || '';
    if (!expiry && (offer.endDate || offer.end)) {
      try {
        const d = new Date(offer.endDate || offer.end);
        if (!isNaN(d.getTime())) {
          expiry = `Valid till ${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        }
      } catch {
        // Fallback
      }
    }
    if (!expiry) {
      expiry = 'Limited time offer';
    }

    return {
      id: offer.id || code,
      code,
      title,
      text,
      expiry,
      discountValue: offer.discountValue,
      discountType: offer.discountType || offer.type,
      minOrder: minOrderVal,
      status: offer.status || 'Active',
    };
  },

  /**
   * Endpoint 1: GET /api/offers
   * Retrieve active promotional offers. Public endpoint, no Bearer token required.
   * Returns: Promise resolving to OfferResponse[] (mapped to UI coupon format)
   */
  getActiveOffers: (config = {}) => {
    return api
      .get("/offers", config)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        return list.map(couponService.mapOfferToCoupon).filter(Boolean);
      })
      .catch((err) => {
        // Graceful error logging, rethrow or return empty list
        console.warn("Could not load offers from /api/offers:", err);
        return [];
      });
  },

  /**
   * Endpoint 2: GET /api/offers/{id}
   * Retrieve single offer details by ID.
   */
  getOfferById: (id, config = {}) => {
    return api
      .get(`/offers/${id}`, config)
      .then((data) => {
        const offer = data?.data || data;
        return couponService.mapOfferToCoupon(offer);
      });
  },

  /**
   * Endpoint 3: GET /api/offers/product/{productId}
   * Retrieve offers applicable on a specific product ID.
   */
  getOffersByProduct: (productId, config = {}) => {
    return api
      .get(`/offers/product/${productId}`, config)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        return list.map(couponService.mapOfferToCoupon).filter(Boolean);
      });
  },

  /**
   * Endpoint 4: GET /api/cart?coupon=CODE
   * Applies coupon code to validate against cart rules:
   * Not paused, within start/end date, usage limit, min order value, audience ALL_CUSTOMERS.
   */
  validateCouponWithCart: (code, config = {}) => {
    return api.get("/cart", {
      ...config,
      params: {
        ...(config.params || {}),
        coupon: (code || "").trim(),
      },
    });
  },
};

export default couponService;
