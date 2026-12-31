import api from "../auth/api";

const STORAGE_KEY_UPIS = "amihive_saved_upis";
const STORAGE_KEY_CARDS = "amihive_saved_cards";
const STORAGE_KEY_WALLET = "amihive_wallet_balance";

/**
 * 3.5 Payments and Wallet API Service
 * Standard Axios HTTP methods returning Promises.
 * Handles live backend payment endpoints and client-persisted saved payment methods / wallet.
 */
export const paymentService = {
  /**
   * Endpoint 1: POST /api/payments
   * Process payment for an order (checkout workflow).
   * Body: PaymentRequest { orderId, amount, paymentMethod, paymentDetails }
   */
  processPayment: (paymentRequest, config = {}) => {
    return api.post("/payments", paymentRequest, config);
  },

  /**
   * Endpoint 2: GET /api/payments/{id}
   * Retrieve payment transaction details by transaction ID (own payments only).
   */
  getPaymentById: (paymentId, config = {}) => {
    return api.get(`/payments/${paymentId}`, config);
  },

  /**
   * Load saved cards (returns Promise)
   */
  getSavedCards: () => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_CARDS) || "[]");
        resolve(Array.isArray(stored) ? stored : []);
      } catch {
        resolve([]);
      }
    });
  },

  /**
   * Save new card (returns Promise)
   */
  saveCard: (card) => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_CARDS) || "[]");
        const newCard = {
          id: `c_${Date.now()}`,
          ...card,
        };
        const updated = [...stored, newCard];
        localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(updated));
        resolve(newCard);
      } catch {
        resolve(card);
      }
    });
  },

  /**
   * Remove card by ID (returns Promise)
   */
  removeCard: (cardId) => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_CARDS) || "[]");
        const updated = stored.filter((c) => c.id !== cardId);
        localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(updated));
        resolve(cardId);
      } catch {
        resolve(cardId);
      }
    });
  },

  /**
   * Load saved UPI IDs (returns Promise)
   */
  getSavedUpis: () => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_UPIS) || "[]");
        resolve(Array.isArray(stored) ? stored : []);
      } catch {
        resolve([]);
      }
    });
  },

  /**
   * Save a valid UPI ID (returns Promise)
   */
  saveUpi: (upiId) => {
    return new Promise((resolve, reject) => {
      const trimmed = (upiId || "").trim();
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
        reject(new Error("Please enter a valid UPI ID (e.g., yourname@bank)."));
        return;
      }
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_UPIS) || "[]");
        if (!stored.includes(trimmed)) {
          stored.push(trimmed);
          localStorage.setItem(STORAGE_KEY_UPIS, JSON.stringify(stored));
        }
        resolve(trimmed);
      } catch {
        resolve(trimmed);
      }
    });
  },

  /**
   * Remove saved UPI ID (returns Promise)
   */
  removeUpi: (upiId) => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_UPIS) || "[]");
        const updated = stored.filter((u) => u !== upiId);
        localStorage.setItem(STORAGE_KEY_UPIS, JSON.stringify(updated));
        resolve(upiId);
      } catch {
        resolve(upiId);
      }
    });
  },

  /**
   * Get wallet / gift card balance (returns Promise)
   */
  getWalletBalance: () => {
    return new Promise((resolve) => {
      try {
        const val = Number(localStorage.getItem(STORAGE_KEY_WALLET) || 0);
        resolve(isNaN(val) ? 0 : val);
      } catch {
        resolve(0);
      }
    });
  },

  /**
   * Redeem gift card code (returns Promise)
   */
  redeemGiftCard: (code) => {
    return new Promise((resolve, reject) => {
      const clean = (code || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      if (clean.length < 8) {
        reject(new Error("Gift card code must be at least 8 characters."));
        return;
      }
      try {
        const prev = Number(localStorage.getItem(STORAGE_KEY_WALLET) || 0);
        const credit = 500;
        const newTotal = prev + credit;
        localStorage.setItem(STORAGE_KEY_WALLET, String(newTotal));
        resolve({ code: clean, credited: credit, newBalance: newTotal });
      } catch {
        resolve({ code: clean, credited: 500, newBalance: 500 });
      }
    });
  },
};

export default paymentService;
