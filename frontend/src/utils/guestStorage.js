/**
 * Guest Cart and Wishlist Storage Utility
 * Supports Amazon-style guest shopping: browse, add to cart & wishlist without login.
 * Automatically syncs guest items to the user account upon login/signup.
 */

const GUEST_CART_KEY = "amihive_guest_cart";
const GUEST_WISHLIST_KEY = "amihive_guest_wishlist";

export function hasAuthToken() {
  try {
    const sessionAuth = JSON.parse(sessionStorage.getItem("amihive_auth") || "null");
    const localAuth = JSON.parse(localStorage.getItem("amihive_auth") || "null");
    return Boolean(
      sessionAuth?.token ||
      localAuth?.token ||
      sessionStorage.getItem("token") ||
      localStorage.getItem("token")
    );
  } catch {
    return Boolean(sessionStorage.getItem("token") || localStorage.getItem("token"));
  }
}

// ==========================================
// GUEST CART HELPERS
// ==========================================

function readGuestCartItems() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to read guest cart", e);
    return [];
  }
}

function writeGuestCartItems(items) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch (e) {
    console.error("Failed to write guest cart", e);
  }
}

function normalizeGuestCartItem(item) {
  const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
  const quantity = Math.max(1, Number(item.quantity ?? item.qty ?? 1));
  const lineTotal = Number(item.lineTotal ?? (unitPrice * quantity));

  return {
    cartItemId: String(item.cartItemId ?? `guest_${item.productId || item.id || Date.now()}`),
    productId: Number(item.productId ?? item.id),
    name: item.name || item.title || "Luxury Timepiece",
    unitPrice,
    quantity,
    lineTotal,
    imageUrl: item.imageUrl || item.image || (Array.isArray(item.images) ? item.images[0] : "") || "",
    brand: item.brand || "",
    category: item.category || "",
    inStock: item.inStock !== false,
    availableStock: item.availableStock ?? 10,
  };
}

export function getGuestCart() {
  const rawItems = readGuestCartItems();
  const items = rawItems.map(normalizeGuestCartItem);
  const itemCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);

  return {
    items,
    itemCount,
    subtotal,
    total: subtotal,
    offerSavings: 0,
    couponApplied: false,
    couponCode: null,
    couponMessage: null,
    couponDiscount: 0,
    totalSavings: 0,
    deliveryCharge: 0,
    freeDeliveryThreshold: 5000,
    amountToFreeDelivery: Math.max(0, 5000 - subtotal),
    tax: 0,
    hasIssues: false,
  };
}

export function addToGuestCart(itemOrId, qty = 1, productDetails = {}) {
  const currentItems = readGuestCartItems();
  const isObject = typeof itemOrId === "object" && itemOrId !== null;
  const productId = Number(isObject ? (itemOrId.productId || itemOrId.id) : itemOrId);
  const quantityToAdd = Math.max(1, Number(isObject ? (itemOrId.quantity || qty) : qty) || 1);

  const existingIndex = currentItems.findIndex(
    (it) => Number(it.productId ?? it.id) === productId
  );

  if (existingIndex >= 0) {
    const existing = currentItems[existingIndex];
    const newQty = (existing.quantity || 1) + quantityToAdd;
    currentItems[existingIndex] = {
      ...existing,
      quantity: newQty,
      lineTotal: Number(existing.unitPrice || existing.price || 0) * newQty,
    };
  } else {
    const details = isObject ? { ...itemOrId, ...productDetails } : productDetails;
    const unitPrice = Number(details.price ?? details.unitPrice ?? 0);
    const newItem = {
      cartItemId: `guest_${productId}_${Date.now()}`,
      productId,
      name: details.name || details.title || "Luxury Timepiece",
      unitPrice,
      quantity: quantityToAdd,
      lineTotal: unitPrice * quantityToAdd,
      imageUrl: details.imageUrl || details.image || (Array.isArray(details.images) ? details.images[0] : "") || "",
      brand: details.brand || "",
      category: details.category || "",
      inStock: details.inStock !== false,
      availableStock: details.availableStock ?? 10,
    };
    currentItems.push(newItem);
  }

  writeGuestCartItems(currentItems);
  window.dispatchEvent(new Event("amihive:cart-changed"));
  return getGuestCart();
}

export function updateGuestCartQty(cartItemId, qty) {
  const currentItems = readGuestCartItems();
  const newQty = Number(qty);

  let updated;
  if (newQty <= 0) {
    updated = currentItems.filter((it) => String(it.cartItemId ?? it.id) !== String(cartItemId));
  } else {
    updated = currentItems.map((it) => {
      if (String(it.cartItemId ?? it.id) === String(cartItemId)) {
        const unitPrice = Number(it.unitPrice ?? it.price ?? 0);
        return {
          ...it,
          quantity: newQty,
          lineTotal: unitPrice * newQty,
        };
      }
      return it;
    });
  }

  writeGuestCartItems(updated);
  window.dispatchEvent(new Event("amihive:cart-changed"));
  return getGuestCart();
}

export function removeFromGuestCart(cartItemId) {
  const currentItems = readGuestCartItems();
  const updated = currentItems.filter(
    (it) => String(it.cartItemId ?? it.id) !== String(cartItemId)
  );
  writeGuestCartItems(updated);
  window.dispatchEvent(new Event("amihive:cart-changed"));
  return getGuestCart();
}

export function clearGuestCart() {
  try {
    localStorage.removeItem(GUEST_CART_KEY);
  } catch (e) {
    console.error(e);
  }
  window.dispatchEvent(new Event("amihive:cart-changed"));
  return getGuestCart();
}

export function getGuestCartCount() {
  const items = readGuestCartItems();
  return items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
}

// ==========================================
// GUEST WISHLIST HELPERS
// ==========================================

function readGuestWishlistItems() {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to read guest wishlist", e);
    return [];
  }
}

function writeGuestWishlistItems(items) {
  try {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  } catch (e) {
    console.error("Failed to write guest wishlist", e);
  }
}

export function getGuestWishlist() {
  return readGuestWishlistItems();
}

export function getGuestWishlistIds() {
  const items = readGuestWishlistItems();
  return items.map((it) => (typeof it === "object" ? Number(it.productId || it.id) : Number(it))).filter(Boolean);
}

export function getGuestWishlistCount() {
  return readGuestWishlistItems().length;
}

export function isGuestWishlisted(productId) {
  const ids = getGuestWishlistIds();
  return ids.includes(Number(productId));
}

export function addToGuestWishlist(productId, productDetails = {}) {
  const items = readGuestWishlistItems();
  const numId = Number(productId);

  const exists = items.some((it) =>
    typeof it === "object" ? Number(it.productId || it.id) === numId : Number(it) === numId
  );

  if (!exists) {
    items.unshift({
      id: numId,
      productId: numId,
      name: productDetails.name || productDetails.title || "Luxury Timepiece",
      price: Number(productDetails.price || 0),
      imageUrl: productDetails.imageUrl || productDetails.image || (Array.isArray(productDetails.images) ? productDetails.images[0] : "") || "",
      brand: productDetails.brand || "",
      category: productDetails.category || "",
      addedAt: new Date().toISOString(),
    });
    writeGuestWishlistItems(items);
    window.dispatchEvent(new Event("amihive:wishlist-changed"));
  }

  return { success: true, count: items.length };
}

export function removeFromGuestWishlist(productId) {
  const items = readGuestWishlistItems();
  const numId = Number(productId);

  const filtered = items.filter((it) =>
    typeof it === "object" ? Number(it.productId || it.id) !== numId : Number(it) !== numId
  );

  writeGuestWishlistItems(filtered);
  window.dispatchEvent(new Event("amihive:wishlist-changed"));
  return { success: true, count: filtered.length };
}

export function clearGuestWishlist() {
  try {
    localStorage.removeItem(GUEST_WISHLIST_KEY);
  } catch (e) {
    console.error(e);
  }
  window.dispatchEvent(new Event("amihive:wishlist-changed"));
  return { success: true, count: 0 };
}

// ==========================================
// POST-LOGIN SYNC: MERGE GUEST DATA TO USER
// ==========================================

export async function syncGuestDataToServer(services = {}) {
  const { cartService, wishlistService } = services;
  const guestCartItems = readGuestCartItems();
  const guestWishlistItems = readGuestWishlistItems();

  let hasChanges = false;

  // 1. Sync Cart Items to Backend
  if (guestCartItems.length > 0 && cartService && typeof cartService.addToCart === "function") {
    try {
      for (const item of guestCartItems) {
        const prodId = Number(item.productId || item.id);
        const qty = Number(item.quantity || 1);
        if (prodId) {
          await cartService.addToCart(prodId, qty).catch((err) => {
            console.warn(`Could not sync guest cart item ${prodId}:`, err);
          });
        }
      }
      localStorage.removeItem(GUEST_CART_KEY);
      hasChanges = true;
    } catch (e) {
      console.error("Failed to sync guest cart to server:", e);
    }
  }

  // 2. Sync Wishlist Items to Backend
  if (guestWishlistItems.length > 0 && wishlistService && typeof wishlistService.addToWishlist === "function") {
    try {
      for (const item of guestWishlistItems) {
        const prodId = typeof item === "object" ? Number(item.productId || item.id) : Number(item);
        if (prodId) {
          await wishlistService.addToWishlist(prodId).catch((err) => {
            console.warn(`Could not sync guest wishlist item ${prodId}:`, err);
          });
        }
      }
      localStorage.removeItem(GUEST_WISHLIST_KEY);
      hasChanges = true;
    } catch (e) {
      console.error("Failed to sync guest wishlist to server:", e);
    }
  }

  if (hasChanges) {
    window.dispatchEvent(new Event("amihive:cart-changed"));
    window.dispatchEvent(new Event("amihive:wishlist-changed"));
  }
}
