import React from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiFlag,
  FiHelpCircle,
  FiInfo,
  FiMessageSquare,
  FiStar,
  FiThumbsDown,
} from "react-icons/fi";

export const reviewsCss = "";

// Placeholder dictionary for legacy svg avatars if needed
export const productImages = {};

// Clean zeroed state - all mock / dummy review records removed
export const initialReviews = [];

// Clean baseline arrays - all mock analytics removed
export const ratingBreakdown = [];
export const recentFlagged = [];
export const sentiment = [];
export const topProducts = [];
export const recentReplies = [];
export const moderationNotes = [];

export const REVIEWS_KPIS = [
  ["Total Reviews", "0", null, null, "success", FiHelpCircle],
  ["Pending Approval", "0", null, null, "warning", FiClock],
  ["Average Rating", "0.0", null, null, "warning", FiStar],
  ["Flagged Reviews", "0", null, null, "danger", FiFlag],
  ["Response Rate", "0%", null, null, "success", FiMessageSquare],
  ["Negative Reviews", "0", null, null, "danger", FiThumbsDown],
];

export const REVIEWS_TABS = [
  ["All Reviews", 0],
  ["Published", 0],
  ["Flagged", 0],
  ["Replied", 0],
];

export const RATING_FILTER_OPTIONS = [
  { value: "All Ratings", label: "Rating: All" },
  "5 Stars",
  "4 Stars",
  "3 Stars",
  "2 Stars",
  "1 Star",
];

export const PRODUCT_FILTER_OPTIONS = [
  { value: "All Products", label: "Product: All" },
];

export const STATUS_FILTER_OPTIONS = [
  { value: "All Statuses", label: "Status: All" },
  "Published",
  "Pending",
  "Flagged",
  "Rejected",
];

/**
 * Computes dynamic KPI card tuples from live reviews list
 */
export function computeReviewsKpis(reviews = []) {
  const total = reviews.length;
  const pending = reviews.filter(
    (r) => String(r.status).toUpperCase() === "PENDING"
  ).length;

  const validRatings = reviews
    .map((r) => Number(r.rating))
    .filter((rating) => !isNaN(rating) && rating > 0);

  const avgRating =
    validRatings.length > 0
      ? (
          validRatings.reduce((sum, val) => sum + val, 0) / validRatings.length
        ).toFixed(1)
      : "0.0";

  const flagged = reviews.filter(
    (r) => String(r.status).toUpperCase() === "FLAGGED"
  ).length;

  const replied = reviews.filter(
    (r) =>
      r.response === "Replied" ||
      (r.merchantReply && String(r.merchantReply).trim().length > 0)
  ).length;

  const responseRate =
    total > 0 ? `${Math.round((replied / total) * 100)}%` : "0%";

  const negative = reviews.filter((r) => {
    const isLowRating = Number(r.rating) <= 2 && Number(r.rating) > 0;
    const isNegativeSentiment =
      String(r.sentiment).toLowerCase() === "negative";
    return isLowRating || isNegativeSentiment;
  }).length;

  return [
    ["Total Reviews", total.toLocaleString("en-IN"), null, null, "success", FiHelpCircle],
    ["Pending Approval", pending.toLocaleString("en-IN"), null, null, "warning", FiClock],
    ["Average Rating", avgRating, null, null, "warning", FiStar],
    ["Flagged Reviews", flagged.toLocaleString("en-IN"), null, null, "danger", FiFlag],
    ["Response Rate", responseRate, null, null, "success", FiMessageSquare],
    ["Negative Reviews", negative.toLocaleString("en-IN"), null, null, "danger", FiThumbsDown],
  ];
}

/**
 * Computes dynamic tab counts from live reviews list
 */
export function computeReviewsTabs(reviews = []) {
  const total = reviews.length;
  const pending = reviews.filter(
    (r) => String(r.status).toUpperCase() === "PENDING"
  ).length;
  const published = reviews.filter(
    (r) => String(r.status).toUpperCase() === "PUBLISHED"
  ).length;
  const flagged = reviews.filter(
    (r) => String(r.status).toUpperCase() === "FLAGGED"
  ).length;
  const replied = reviews.filter(
    (r) =>
      r.response === "Replied" ||
      (r.merchantReply && String(r.merchantReply).trim().length > 0)
  ).length;

  return [
    ["All Reviews", total],
    ["Published", published],
    ["Flagged", flagged],
    ["Replied", replied],
  ];
}

/**
 * Computes dynamic rating breakdown (5★ to 1★)
 */
export function computeRatingBreakdown(reviews = []) {
  const total = reviews.length;
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  reviews.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    if (counts[star] !== undefined) {
      counts[star]++;
    }
  });

  const colors = {
    5: "#28b34d",
    4: "#71cc78",
    3: "#f6b544",
    2: "#f18d42",
    1: "#e5484d",
  };

  return [5, 4, 3, 2, 1].map((star) => {
    const c = counts[star] || 0;
    const pct = total > 0 ? ((c / total) * 100).toFixed(1) : "0.0";
    return {
      label: `${star} Star${star > 1 ? "s" : ""}`,
      count: c.toLocaleString("en-IN"),
      rawCount: c,
      percent: `${pct}%`,
      rawPercent: total > 0 ? (c / total) * 100 : 0,
      color: colors[star],
    };
  });
}

/**
 * Computes dynamic sentiment breakdown (Positive, Neutral, Negative)
 */
export function computeSentiment(reviews = []) {
  const total = reviews.length;
  let pos = 0;
  let neu = 0;
  let neg = 0;

  reviews.forEach((r) => {
    const rating = Number(r.rating) || 0;
    const s = String(r.sentiment || "").toLowerCase();
    if (s === "positive" || rating >= 4) {
      pos++;
    } else if (s === "neutral" || rating === 3) {
      neu++;
    } else {
      neg++;
    }
  });

  const calcPct = (c) => (total > 0 ? ((c / total) * 100).toFixed(1) : "0.0");

  return [
    {
      label: "Positive",
      count: pos.toLocaleString("en-IN"),
      rawCount: pos,
      percent: `${calcPct(pos)}%`,
      color: "#28b34d",
    },
    {
      label: "Neutral",
      count: neu.toLocaleString("en-IN"),
      rawCount: neu,
      percent: `${calcPct(neu)}%`,
      color: "#176cec",
    },
    {
      label: "Negative",
      count: neg.toLocaleString("en-IN"),
      rawCount: neg,
      percent: `${calcPct(neg)}%`,
      color: "#e5484d",
    },
  ];
}

/**
 * Computes top reviewed products aggregated from live reviews
 */
export function computeTopProducts(reviews = []) {
  const productMap = {};

  reviews.forEach((r) => {
    const key = r.product || "Unknown Product";
    if (!productMap[key]) {
      productMap[key] = {
        name: key,
        sku: r.sku || "",
        image: r.productImage || "",
        count: 0,
        ratingsSum: 0,
      };
    }
    productMap[key].count++;
    productMap[key].ratingsSum += Number(r.rating) || 0;
  });

  return Object.values(productMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((item, index) => ({
      rank: index + 1,
      name: item.name,
      sku: item.sku,
      image: item.image,
      count: `${item.count} review${item.count === 1 ? "" : "s"}`,
      rawCount: item.count,
      rating: item.count > 0 ? (item.ratingsSum / item.count).toFixed(1) : "0.0",
    }));
}

/**
 * Extracts recent flagged reviews from live list
 */
export function computeRecentFlagged(reviews = []) {
  return reviews
    .filter((r) => String(r.status).toUpperCase() === "FLAGGED")
    .slice(0, 5)
    .map((r) => ({
      name: r.reviewer,
      initials: r.initials,
      product: r.product,
      rating: r.rating,
      date: r.submittedDate || "Recent",
    }));
}

/**
 * Extracts recent merchant replies from live list
 */
export function computeRecentReplies(reviews = []) {
  return reviews
    .filter(
      (r) =>
        r.merchantReply && String(r.merchantReply).trim().length > 0
    )
    .slice(0, 5)
    .map((r) => ({
      product: r.product,
      image: r.productImage,
      meta: `Replied · ${r.submittedDate || "Recent"}`,
      text: r.merchantReply,
    }));
}
