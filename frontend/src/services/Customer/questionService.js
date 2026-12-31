import api from "../auth/api";

/**
 * Product Q&A Service (Customer)
 * Uses Promise .then() chains on the shared Axios instance (`api`).
 *
 * Endpoints:
 * 1. GET  /api/questions/products/{productId}?page=0&size=10  (Public, answered only)
 * 2. POST /api/questions/products/{productId}                  (Customer, saved as PENDING)
 * 3. GET  /api/questions/my                                    (Customer, all own questions)
 */
export function getProductQuestions(
  productId,
  { page = 0, size = 10 } = {},
  config = {}
) {
  return api
    .get(`/questions/products/${productId}`, {
      ...config,
      params: {
        page,
        size,
        ...(config.params || {}),
      },
    })
    .then((data) => {
      const content = Array.isArray(data?.content) ? data.content : [];
      return {
        content,
        page: typeof data?.page === "number" ? data.page : page,
        size: typeof data?.size === "number" ? data.size : size,
        totalElements:
          typeof data?.totalElements === "number"
            ? data.totalElements
            : content.length,
        totalPages: typeof data?.totalPages === "number" ? data.totalPages : 1,
        last: typeof data?.last === "boolean" ? data.last : true,
      };
    });
}

export function askProductQuestion(productId, question, config = {}) {
  return api
    .post(`/questions/products/${productId}`, { question }, config)
    .then((data) => data);
}

export function getMyQuestions(config = {}) {
  return api
    .get("/questions/my", config)
    .then((data) => (Array.isArray(data) ? data : []));
}

export const questionService = {
  getProductQuestions,
  askProductQuestion,
  getMyQuestions,
};

export default questionService;
