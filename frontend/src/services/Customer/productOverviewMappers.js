import { imgUrl } from "../auth/api";
import { toCardProduct } from "./mappers";

export function formatRating(val) {
  if (val === undefined || val === null || isNaN(val)) return "0.0";
  const num = Number(val);
  return (Math.round(num * 10) / 10).toFixed(1);
}

export function formatReviewDate(createdAt, submittedDate) {
  if (!createdAt) return "Recently";

  try {
    const created = new Date(createdAt);
    if (isNaN(created.getTime())) return "Recently";

    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - created.getTime());
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;

    const diffWeeks = Math.floor(diffDays / 7);
    if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? "s" : ""} ago`;

    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;

    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears} year${diffYears > 1 ? "s" : ""} ago`;
  } catch {
    return "Recently";
  }
}

export function getReviewerInitials(name) {
  if (!name || typeof name !== "string") return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_BG_PALETTE = [
  "bg-primary",
  "bg-primary-container",
  "bg-secondary",
  "bg-secondary-container",
];

function normalizeFaqItem(item, index = 0) {
  if (!item || !item.question || !item.answer) return null;
  return {
    id: item.id ?? `faq-${index}`,
    question: String(item.question).trim(),
    answer: String(item.answer).trim(),
    category: item.category ? String(item.category).trim() : "Product & Specs",
  };
}

function toContent(raw) {
  if (!raw) return null;
  const rawFaqs = Array.isArray(raw.faqs) ? raw.faqs : [];
  return {
    ...raw,
    specImageUrl: raw.specImageUrl ? imgUrl(raw.specImageUrl) : "",
    specs: Array.isArray(raw.specs) ? raw.specs : [],
    optionGroups: Array.isArray(raw.optionGroups) ? raw.optionGroups : [],
    faqs: rawFaqs.map(normalizeFaqItem).filter(Boolean),
    story: raw.story
      ? {
          ...raw.story,
          imageUrl: raw.story.imageUrl ? imgUrl(raw.story.imageUrl) : "",
          stats: Array.isArray(raw.story.stats) ? raw.story.stats : [],
        }
      : null,
  };
}

export function toOverviewProduct(detail) {
  if (!detail) return null;

  const id = detail.id;
  const name = detail.name || detail.title || "Luxury Timepiece";
  const brand = detail.brand || "";
  const category = detail.category || "";
  const variant = detail.variant || "";
  const sku = detail.sku || "";
  const description = detail.description || "";
  const catalogPath = detail.catalogPath || "";

  const price = detail.price !== undefined && detail.price !== null ? Number(detail.price) : 0;
  const mrp = detail.mrp !== undefined && detail.mrp !== null ? Number(detail.mrp) : null;
  const discountPercent =
    detail.discountPercent !== undefined && detail.discountPercent !== null
      ? Number(detail.discountPercent)
      : null;

  const saveAmount = mrp !== null ? Math.max(0, mrp - price) : null;

  const inStock = detail.inStock !== false;
  const lowStock = Boolean(detail.lowStock);
  const availableStock =
    detail.availableStock !== undefined && detail.availableStock !== null
      ? Number(detail.availableStock)
      : 0;

  const averageRating =
    detail.averageRating !== undefined && detail.averageRating !== null
      ? Number(detail.averageRating)
      : 0;
  const reviewCount =
    detail.reviewCount !== undefined && detail.reviewCount !== null
      ? Number(detail.reviewCount)
      : 0;
  const formattedRating = formatRating(averageRating);

  const rawImages = Array.isArray(detail.images) ? detail.images : [];
  const normalizedImages = rawImages.map(imgUrl).filter(Boolean);

  const variants = Array.isArray(detail.variants)
    ? detail.variants.map((v) => ({
        ...v,
        imageUrl: v.imageUrl ? imgUrl(v.imageUrl) : "",
      }))
    : [];

  const colors = Array.isArray(detail.colors) ? detail.colors : [];
  const sizes = Array.isArray(detail.sizes) ? detail.sizes : [];

  const content = toContent(detail.content);
  const topLevelFaqs = Array.isArray(detail.faqs)
    ? detail.faqs.map(normalizeFaqItem).filter(Boolean)
    : [];
  const faqs = topLevelFaqs.length > 0 ? topLevelFaqs : content?.faqs || [];

  return {
    id,
    name,
    brand,
    category,
    variant,
    sku,
    description,
    catalogPath,
    price,
    mrp,
    discountPercent,
    saveAmount,
    inStock,
    lowStock,
    availableStock,
    averageRating,
    rating: averageRating,
    formattedRating,
    reviewCount,
    images: normalizedImages,
    variants,
    colors,
    sizes,
    faqs,
    content,
    raw: detail,
  };
}

export function toReviewCard(review, index = 0) {
  if (!review) return null;

  const id = review.id ?? index;
  const reviewerName = review.reviewer || review.userName || "Verified Collector";
  const initials = getReviewerInitials(reviewerName);
  const rating = Number(review.rating) || 5;
  const title = review.title || "";
  const comment = review.comment || review.text || "";
  const date = formatReviewDate(review.createdAt, null);
  const merchantReply = review.merchantReply || null;
  const avatarBg = AVATAR_BG_PALETTE[index % AVATAR_BG_PALETTE.length];

  const rawImages = review.images || review.imageUrls || [];
  const images = Array.isArray(rawImages)
    ? rawImages.filter(Boolean)
    : (typeof rawImages === "string" && rawImages.trim() ? [rawImages] : []);
  const imageUrl =
    review.imageUrl || (images.length > 0 ? images[0] : null);

  return {
    id,
    reviewer: reviewerName,
    name: reviewerName,
    initials,
    avatarBg,
    rating,
    title,
    body: comment,
    comment,
    time: date,
    date,
    merchantReply,
    city: review.city || "Verified Collector",
    imageUrl,
    images: images.length > 0 ? images : (imageUrl ? [imageUrl] : []),
    raw: review,
  };
}

export { toCardProduct };