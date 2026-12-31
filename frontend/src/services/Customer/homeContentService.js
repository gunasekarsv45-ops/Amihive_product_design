import apiClient from "../auth/apiClient";

export const homeContentService = {
  getValueDeal: ({ signal } = {}) => {
    return apiClient
      .get("/home/value-deal", { signal })
      .then((res) => res.data?.data || null);
  },

  getContent: (section, { signal } = {}) => {
    return apiClient
      .get("/home/content", { params: { section }, signal })
      .then((res) => res.data?.data || []);
  },

  getReviewSummary: ({ signal } = {}) => {
    return apiClient
      .get("/home/review-summary", { signal })
      .then((res) => res.data?.data || null);
  },
};

export default homeContentService;
