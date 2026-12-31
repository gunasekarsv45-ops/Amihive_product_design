import api from "../auth/api";

/**
 * Help & FAQ API Service
 * Standard Axios HTTP methods returning Promises using .then(), .catch(), .finally().
 * 
 * Official Endpoints from Backend Guide:
 * 1. GET  /api/home/store-info     -> Store info, support email, phone number, shipping settings
 * 2. GET  /api/faqs                -> Frequently asked questions catalog (category, search query)
 * 3. GET  /api/faqs/categories     -> FAQ category tags and topics
 * 4. POST /api/contact             -> Submit customer concierge inquiry / ticket
 */
export const helpService = {
  /**
   * Endpoint 1: GET /api/public/store-info or /api/home/store-info
   * Fetch official store contact information, support hours, email, and phone.
   */
  getStoreInfo: (config = {}) => {
    return api.get("/public/store-info", config).catch(() => api.get("/home/store-info", config));
  },

  /**
   * Endpoint 2: GET /api/faqs
   * Fetch FAQs, optionally filtered by category or search term.
   */
  getFaqs: (params = {}, config = {}) => {
    return api
      .get("/faqs", {
        ...config,
        params: {
          ...(config.params || {}),
          ...params,
        },
      })
      .catch(() => {
        // Fallback to home content service for FAQ section if standalone route is absent
        return api.get("/home/content", {
          ...config,
          params: { section: "faq" },
        });
      });
  },

  /**
   * Endpoint 3: GET /api/faqs/categories
   * Fetch list of available FAQ topic categories.
   */
  getCategories: (config = {}) => {
    return api.get("/faqs/categories", config);
  },

  /**
   * Endpoint 4: POST /api/contact
   * Submit an inquiry to the customer concierge desk.
   * Body: { fullName, email, category, orderId, message }
   */
  submitInquiry: (inquiryData, config = {}) => {
    const payload = {
      fullName: inquiryData.fullName || inquiryData.name || "",
      email: inquiryData.email || "",
      category: inquiryData.category || inquiryData.topic || "General Enquiry",
      message: inquiryData.message || inquiryData.query || "",
    };
    if (inquiryData.orderId && String(inquiryData.orderId).trim()) {
      payload.orderId = String(inquiryData.orderId).trim();
    }
    return api.post("/contact", payload, config);
  },
};

export default helpService;
