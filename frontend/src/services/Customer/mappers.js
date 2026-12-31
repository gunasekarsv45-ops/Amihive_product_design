import { imgUrl } from "../auth/api";

export function toCardProduct(apiItem) {
  if (!apiItem) return null;

  const id = apiItem.id;
  const name = apiItem.name || apiItem.title || "Luxury Timepiece";
  const brand = apiItem.brand || "";
  const category = apiItem.category || "";
  const sku = apiItem.sku || "";

  const price = apiItem.price !== undefined && apiItem.price !== null ? apiItem.price : 0;
  const mrp = apiItem.mrp !== undefined && apiItem.mrp !== null ? apiItem.mrp : null;
  const discountPercent =
    apiItem.discountPercent !== undefined && apiItem.discountPercent !== null
      ? Number(apiItem.discountPercent)
      : null;

  const discountText = discountPercent !== null ? `Save ${discountPercent}%` : null;

  const inStock = apiItem.inStock !== false;
  const lowStock = Boolean(apiItem.lowStock);

  let stockStatusText = "In Stock";
  let stockBadge = null;

  if (!inStock) {
    stockStatusText = "Out of Stock";
    stockBadge = "Out of Stock";
  } else if (lowStock) {
    stockStatusText = "Few Left";
    stockBadge = "Few Left";
  } else if (discountText) {
    stockBadge = discountText;
  }

  const reviewCount = Number(apiItem.reviewCount) || 0;
  const rawRating =
    apiItem.rating !== undefined && apiItem.rating !== null
      ? Number(apiItem.rating)
      : apiItem.averageRating !== undefined && apiItem.averageRating !== null
      ? Number(apiItem.averageRating)
      : 0;

  const ratingVal = reviewCount > 0 ? rawRating : null;
  const reviewsVal = reviewCount > 0 ? reviewCount : null;

  const rawImg = apiItem.imageUrl || (Array.isArray(apiItem.images) && apiItem.images[0]) || "";
  const currentImg = imgUrl(rawImg);
  const imageList = Array.isArray(apiItem.images) && apiItem.images.length > 0
    ? apiItem.images.map(imgUrl)
    : [currentImg].filter(Boolean);

  const spec = apiItem.spec || (sku ? `SKU: ${sku}` : category);
  const subtitle = apiItem.variant || brand || category;

  return {
    id,
    name,
    title: name,
    brand,
    subtitle,
    category,
    sku,
    spec,
    price,
    originalPrice: mrp,
    mrp,
    discount: discountText,
    badge: apiItem.badge || stockBadge,
    stock: stockStatusText,
    stockLeft: lowStock ? "Few" : null,
    inStock,
    lowStock,
    rating: ratingVal,
    reviews: reviewsVal,
    img: currentImg,
    image: currentImg,
    images: imageList,
    alt: `${name} - ${brand}`,
    isTeaser: false,
    raw: apiItem,
  };
}

export function formatINR(val) {
  if (val === null || val === undefined) return "";
  const num = Number(val);
  if (isNaN(num)) return String(val);
  return `₹${num.toLocaleString("en-IN")}`;
}