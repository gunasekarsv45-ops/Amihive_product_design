import api, { imgUrl } from "../auth/api";

/**
 * Admin Review Service
 * Built on services/api.js matching ReviewController.java (/api/reviews)
 * Base URL: http://localhost:8080/api (or VITE_API_BASE_URL)
 * Controller path: /api/reviews; Admin endpoints: /api/reviews/admin
 * Header: Authorization: Bearer ADMIN_TOKEN
 */

/**
 * 1. Get all reviews for admin
 * Endpoint: GET /reviews/admin
 * Optional query: status = 'PENDING' | 'PUBLISHED' | 'FLAGGED' | 'REJECTED' | 'REPLIED'
 */
export function getAllAdminReviews(status = null, config = {}) {
  const url = status && status !== "ALL"
    ? `/reviews/admin?status=${encodeURIComponent(status.toUpperCase())}`
    : `/reviews/admin`;
  return api.get(url, config);
}

/**
 * 2. Approve / Publish review
 * Endpoint: PUT /reviews/admin/{reviewId}/approve
 */
export function approveReview(reviewId, config = {}) {
  return api.put(`/reviews/admin/${reviewId}/approve`, {}, config);
}

/**
 * 3. Flag review for moderation
 * Endpoint: PUT /reviews/admin/{reviewId}/flag
 */
export function flagReview(reviewId, config = {}) {
  return api.put(`/reviews/admin/${reviewId}/flag`, {}, config);
}

/**
 * 4. Reject review
 * Endpoint: PUT /reviews/admin/{reviewId}/reject
 */
export function rejectReview(reviewId, config = {}) {
  return api.put(`/reviews/admin/${reviewId}/reject`, {}, config);
}

/**
 * 5. Add / Update merchant reply
 * Endpoint: PUT /reviews/admin/{reviewId}/reply
 * Body: { reply: string }
 */
export function replyToReview(reviewId, replyText, config = {}) {
  return api.put(
    `/reviews/admin/${reviewId}/reply`,
    { reply: typeof replyText === "string" ? replyText.trim() : replyText?.reply?.trim() },
    config
  );
}

/**
 * 6. Delete review by admin
 * Endpoint: DELETE /reviews/admin/{reviewId}
 */
export function deleteReviewByAdmin(reviewId, config = {}) {
  return api.delete(`/reviews/admin/${reviewId}`, config);
}

/**
 * 7. Get published reviews for a product (Customer / Public endpoint)
 * Endpoint: GET /reviews/products/{productId}
 */
export function getProductReviews(productId, config = {}) {
  return api.get(`/reviews/products/${productId}`, config);
}

/**
 * 8. Get average rating for a product
 * Endpoint: GET /reviews/products/{productId}/average
 */
export function getProductAverageRating(productId, config = {}) {
  return api.get(`/reviews/products/${productId}/average`, config);
}

/**
 * 9. Get review count for a product
 * Endpoint: GET /reviews/products/{productId}/count
 */
export function getProductReviewCount(productId, config = {}) {
  return api.get(`/reviews/products/${productId}/count`, config);
}

/**
 * Helper: Derive user initials from reviewer name
 */
export function deriveInitials(name) {
  if (!name || typeof name !== "string") return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * Helper: Derive avatar color tone based on id % 6 per guide Part 1
 */
export function deriveAvatarTone(id) {
  const tones = ["blue", "indigo", "gold", "cyan", "orange", "red"];
  const num = Math.abs(Number(id) || 0);
  return tones[num % tones.length];
}

/**
 * Helper: Format ISO date string into readable date (e.g. "May 22, 2026")
 */
export function formatReviewDate(isoString) {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return String(isoString);
  }
}

/**
 * Helper: Format ISO date string into readable time (e.g. "10:24 AM")
 */
export function formatReviewTime(isoString) {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

/**
 * Helper: Normalizes backend ReviewResponse DTO to frontend Review shape (Part 1 Mapper)
 */
export function mapReviewResponse(dto) {
  if (!dto) return null;

  const rawStatus = (dto.status || "PENDING").toUpperCase();
  const normalizedStatus =
    rawStatus === "PUBLISHED"
      ? "Published"
      : rawStatus === "FLAGGED"
      ? "Flagged"
      : rawStatus === "REJECTED"
      ? "Rejected"
      : "Pending";

  const reviewerName = dto.reviewer || dto.userName || "Customer";
  const initials = deriveInitials(reviewerName);
  const avatarTone = deriveAvatarTone(dto.id);

  const formattedDate = dto.createdAt ? formatReviewDate(dto.createdAt) : (dto.submittedDate || "");
  const formattedTime = dto.createdAt ? formatReviewTime(dto.createdAt) : (dto.submittedTime || "");
  const updatedDate = dto.updatedAt ? formatReviewDate(dto.updatedAt) : "";
  const repliedDate = dto.repliedAt ? formatReviewDate(dto.repliedAt) : "";

  const hasReply = Boolean(dto.merchantReply && String(dto.merchantReply).trim());
  const responseStatus = hasReply ? "Replied" : "-";

  let sentiment = dto.sentiment;
  if (!sentiment) {
    if (dto.rating >= 4) sentiment = "Positive";
    else if (dto.rating === 3) sentiment = "Neutral";
    else sentiment = "Negative";
  }

  return {
    id: dto.id,
    apiId: dto.id,
    reviewer: reviewerName,
    initials,
    email: dto.email || "",
    avatarTone,
    product: dto.product || "Product",
    sku: dto.sku || "-",
    productId: dto.productId || null,
    productImage: imgUrl(dto.productImage),
    rating: Number(dto.rating) || 0,
    title: dto.title || "",
    text: dto.comment || dto.text || "",
    submittedDate: formattedDate,
    submittedTime: formattedTime,
    rawCreatedAt: dto.createdAt,
    updatedOn: updatedDate,
    rawUpdatedAt: dto.updatedAt,
    status: normalizedStatus,
    response: responseStatus,
    merchantReply: dto.merchantReply || "",
    repliedOn: repliedDate,
    rawRepliedAt: dto.repliedAt || null,
    sentiment,
    city: dto.city || '',
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    imageUrl: dto.imageUrl || null,
    images: Array.isArray(dto.images) ? dto.images : null,
  };
}

const adminReviewService = {
  getReviews: getAllAdminReviews,
  getAllAdminReviews,
  approveReview,
  flagReview,
  rejectReview,
  replyToReview,
  deleteReview: deleteReviewByAdmin,
  deleteReviewByAdmin,
  getProductReviews,
  getProductAverageRating,
  getProductReviewCount,
  mapReview: mapReviewResponse,
  mapReviewResponse,
  deriveInitials,
  deriveAvatarTone,
  formatReviewDate,
  formatReviewTime,
};

export default adminReviewService;
