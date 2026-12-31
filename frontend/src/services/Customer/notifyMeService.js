import api from "../auth/api";
import { hasAuthToken } from "../../utils/guestStorage";

/**
 * Notify Me (Back in Stock) API Service
 *
 * Customer Endpoints:
 * 1. POST   /notify-me/products/{productId}        -> Subscribe to back-in-stock alert
 * 2. DELETE /notify-me/products/{productId}        -> Turn Notify Me off
 * 3. GET    /notify-me/products/{productId}/status -> Button state ({ productId, subscribed, inStock })
 * 4. GET    /notify-me/my                          -> Active alerts list
 */

let myAlertsCache = null;
let myAlertsPromise = null;
let myAlertsFetchedAt = 0;
const CACHE_TTL_MS = 15000;

function emitNotifyChange(detail) {
  myAlertsCache = null;
  myAlertsPromise = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("amihive:notify-me-changed", { detail }));
  }
}

export const notifyMeService = {
  /**
   * Check if customer auth token is present
   */
  isAuthenticated: () => hasAuthToken(),

  /**
   * Endpoint 1: POST /api/notify-me/products/{productId}
   * Subscribe to back-in-stock notifications for an out-of-stock product.
   */
  subscribe: (productId, config = {}) => {
    return api.post(`/notify-me/products/${productId}`, {}, config).then((data) => {
      emitNotifyChange({
        productId: Number(productId),
        subscribed: data?.subscribed ?? true,
        inStock: data?.inStock ?? false,
      });
      return data;
    });
  },

  /**
   * Endpoint 2: DELETE /api/notify-me/products/{productId}
   * Unsubscribe from back-in-stock notifications.
   */
  unsubscribe: (productId, config = {}) => {
    return api.delete(`/notify-me/products/${productId}`, config).then((data) => {
      emitNotifyChange({
        productId: Number(productId),
        subscribed: data?.subscribed ?? false,
        inStock: data?.inStock ?? false,
      });
      return data;
    });
  },

  /**
   * Endpoint 3: GET /api/notify-me/products/{productId}/status
   * Fetch current Notify Me status ({ productId, subscribed, inStock }).
   * Only call when a token exists.
   */
  getStatus: (productId, config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve({
        productId: Number(productId),
        subscribed: false,
        inStock: false,
      });
    }
    return api.get(`/notify-me/products/${productId}/status`, config);
  },

  /**
   * Endpoint 4: GET /api/notify-me/my
   * Fetch customer's active back-in-stock alerts.
   */
  getMyAlerts: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve([]);
    }
    return api
      .get("/notify-me/my", config)
      .then((data) => (Array.isArray(data) ? data : []));
  },

  /**
   * Cached helper for ProductCard grids so multiple out-of-stock cards
   * share a single GET /notify-me/my request instead of N status calls.
   */
  getMyAlertIdsCached: () => {
    if (!hasAuthToken()) {
      return Promise.resolve(new Set());
    }
    const now = Date.now();
    if (myAlertsCache && now - myAlertsFetchedAt < CACHE_TTL_MS) {
      return Promise.resolve(myAlertsCache);
    }
    if (myAlertsPromise) {
      return myAlertsPromise;
    }
    myAlertsPromise = api
      .get("/notify-me/my")
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const ids = new Set(list.map((item) => Number(item.productId)));
        myAlertsCache = ids;
        myAlertsFetchedAt = Date.now();
        myAlertsPromise = null;
        return ids;
      })
      .catch(() => {
        myAlertsPromise = null;
        return new Set();
      });
    return myAlertsPromise;
  },

  clearCache: () => {
    myAlertsCache = null;
    myAlertsPromise = null;
    myAlertsFetchedAt = 0;
  },
};

export default notifyMeService;
