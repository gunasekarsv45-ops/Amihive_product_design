import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { bundleService } from "../services/Customer/bundleService";
import { adminBundleService } from "../services/Admin/adminBundleService";
import { hasAuthToken } from "../utils/guestStorage";

const BundleContext = createContext(null);
const AdminBundleContext = createContext(null);

const MAX_BUNDLE_ADD = 6;

function isItemSelectable(item) {
  return Boolean(item && item.inStock !== false && item.purchasable !== false);
}

function formatBundleAddMessage(res, fallbackCount) {
  const addedCount = Array.isArray(res?.added) ? res.added.length : 0;
  const alreadyCount = Array.isArray(res?.alreadyInCart) ? res.alreadyInCart.length : 0;
  const unavailCount = Array.isArray(res?.unavailable) ? res.unavailable.length : 0;

  const parts = [];
  if (addedCount > 0) parts.push(`${addedCount} item(s) added to cart`);
  if (alreadyCount > 0) parts.push(`${alreadyCount} already in cart`);
  if (unavailCount > 0) parts.push(`${unavailCount} unavailable`);

  if (parts.length > 0) return parts.join(", ");
  return `${fallbackCount} item(s) added to cart`;
}

// ============================================================================
// CUSTOMER BUNDLE PROVIDER & HOOK
// ============================================================================

export function BundleProvider({
  productId,
  onCartUpdated,
  onToast,
  children,
}) {
  const navigate = useNavigate();

  const [bundleData, setBundleData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState("");

  const activeProductIdRef = useRef(productId);
  activeProductIdRef.current = productId;

  const fetchBundle = useCallback((targetId) => {
    if (!targetId) {
      setBundleData(null);
      setSelectedIds([]);
      setError("");
      return Promise.resolve();
    }

    setIsLoading(true);
    setError("");
    setAddError("");
    setAddSuccess("");

    return bundleService
      .getProductBundle(targetId)
      .then((data) => {
        if (String(activeProductIdRef.current) !== String(targetId)) return;
        setBundleData(data || null);

        // Pre-select all in-stock & purchasable items (main + related)
        const initialSelected = [];
        if (isItemSelectable(data?.mainProduct)) {
          initialSelected.push(data.mainProduct.productId);
        }
        if (Array.isArray(data?.items)) {
          data.items.forEach((item) => {
            if (isItemSelectable(item) && item.productId != null) {
              initialSelected.push(item.productId);
            }
          });
        }
        setSelectedIds(initialSelected);
      })
      .catch((err) => {
        if (String(activeProductIdRef.current) !== String(targetId)) return;
        setBundleData(null);
        setSelectedIds([]);
        setError(err?.message || "Unable to load bundle recommendations.");
      })
      .finally(() => {
        if (String(activeProductIdRef.current) !== String(targetId)) return;
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchBundle(productId);
  }, [productId, fetchBundle]);

  const allItems = useMemo(() => {
    if (!bundleData) return [];
    const list = [];
    if (bundleData.mainProduct) list.push(bundleData.mainProduct);
    if (Array.isArray(bundleData.items)) list.push(...bundleData.items);
    return list;
  }, [bundleData]);

  const toggleItem = useCallback(
    (targetProductId) => {
      const target = allItems.find((it) => it.productId === targetProductId);
      if (!isItemSelectable(target)) return;

      setAddError("");
      setAddSuccess("");
      setSelectedIds((prev) =>
        prev.includes(targetProductId)
          ? prev.filter((id) => id !== targetProductId)
          : [...prev, targetProductId]
      );
    },
    [allItems]
  );

  // Recalculate totals dynamically whenever the customer ticks/unticks items
  const selectedSummary = useMemo(() => {
    const selectedItems = allItems.filter((it) =>
      selectedIds.includes(it.productId)
    );
    const totalPrice = selectedItems.reduce(
      (sum, it) => sum + Number(it.price || 0),
      0
    );
    const totalMrp = selectedItems.reduce((sum, it) => {
      const mrpVal = it.mrp != null && Number(it.mrp) > 0 ? Number(it.mrp) : Number(it.price || 0);
      return sum + mrpVal;
    }, 0);
    const totalSavings = Math.max(0, totalMrp - totalPrice);

    return {
      selectedItems,
      selectedCount: selectedItems.length,
      totalPrice,
      totalMrp,
      totalSavings,
    };
  }, [allItems, selectedIds]);

  const addSelectedToCart = useCallback(() => {
    setAddError("");
    setAddSuccess("");

    if (!hasAuthToken()) {
      const msg = "Please sign in to add bundle items to your cart.";
      setAddError(msg);
      if (onToast) onToast(msg);
      navigate("/login", {
        state: { from: window.location.pathname + window.location.search },
      });
      return Promise.resolve(null);
    }

    if (selectedIds.length === 0) {
      const msg = "Select at least one in-stock item to add to cart.";
      setAddError(msg);
      if (onToast) onToast(msg);
      return Promise.resolve(null);
    }

    if (selectedIds.length > MAX_BUNDLE_ADD) {
      const msg = `You can add at most ${MAX_BUNDLE_ADD} bundle items at once.`;
      setAddError(msg);
      if (onToast) onToast(msg);
      return Promise.resolve(null);
    }

    setIsAdding(true);

    return bundleService
      .addBundleToCart(selectedIds)
      .then((res) => {
        const msg = formatBundleAddMessage(res, selectedIds.length);
        setAddSuccess(msg);
        if (onToast) onToast(msg);

        // Refresh cart badge & totals from data.cart.itemCount
        if (onCartUpdated) {
          onCartUpdated(res?.cart || null);
        }
        window.dispatchEvent(new Event("amihive:cart-changed"));
        return res;
      })
      .catch((err) => {
        const msg = err?.message || "Unable to add bundle to cart.";
        setAddError(msg);
        if (onToast) onToast(msg);
        return null;
      })
      .finally(() => {
        setIsAdding(false);
      });
  }, [selectedIds, navigate, onToast, onCartUpdated]);

  const isVisible = Boolean(
    bundleData &&
      bundleData.source !== "NONE" &&
      Array.isArray(bundleData.items) &&
      bundleData.items.length > 0
  );

  const value = useMemo(
    () => ({
      bundleData,
      isVisible,
      isLoading,
      error,
      selectedIds,
      selectedSummary,
      isAdding,
      addError,
      addSuccess,
      toggleItem,
      addSelectedToCart,
      refreshBundle: () => fetchBundle(productId),
    }),
    [
      bundleData,
      isVisible,
      isLoading,
      error,
      selectedIds,
      selectedSummary,
      isAdding,
      addError,
      addSuccess,
      toggleItem,
      addSelectedToCart,
      fetchBundle,
      productId,
    ]
  );

  return (
    <BundleContext.Provider value={value}>{children}</BundleContext.Provider>
  );
}

export function useBundle() {
  const ctx = useContext(BundleContext);
  if (!ctx) {
    throw new Error("useBundle must be used inside a BundleProvider");
  }
  return ctx;
}

// ============================================================================
// ADMIN BUNDLE PROVIDER & HOOK
// ============================================================================

export function AdminBundleProvider({ productId, children }) {
  const [bundleView, setBundleView] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activeIdRef = useRef(productId);
  activeIdRef.current = productId;

  const fetchLinks = useCallback((targetId) => {
    if (!targetId) {
      setBundleView(null);
      setError("");
      return Promise.resolve(null);
    }

    setIsLoading(true);
    setError("");

    return adminBundleService
      .getProductBundleLinks(targetId)
      .then((data) => {
        if (String(activeIdRef.current) !== String(targetId)) return null;
        setBundleView(data || null);
        return data;
      })
      .catch((err) => {
        if (String(activeIdRef.current) !== String(targetId)) return null;
        setError(err?.message || "Unable to load bundle links.");
        return null;
      })
      .finally(() => {
        if (String(activeIdRef.current) !== String(targetId)) return;
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchLinks(productId);
  }, [productId, fetchLinks]);

  const addLink = useCallback(
    (relatedProductId) => {
      if (!productId || !relatedProductId) return Promise.resolve(null);
      setIsMutating(true);
      setError("");
      setSuccessMessage("");

      return adminBundleService
        .linkBundleProduct(productId, relatedProductId)
        .then((data) => {
          setBundleView(data || null);
          setSuccessMessage("Product linked to bundle.");
          return data;
        })
        .catch((err) => {
          setError(err?.message || "Unable to link product to bundle.");
          return null;
        })
        .finally(() => {
          setIsMutating(false);
        });
    },
    [productId]
  );

  const removeLink = useCallback(
    (relatedProductId) => {
      if (!productId || !relatedProductId) return Promise.resolve(null);
      setIsMutating(true);
      setError("");
      setSuccessMessage("");

      return adminBundleService
        .unlinkBundleProduct(productId, relatedProductId)
        .then((data) => {
          setBundleView(data || null);
          setSuccessMessage("Product removed from bundle.");
          return data;
        })
        .catch((err) => {
          setError(err?.message || "Unable to remove product from bundle.");
          return null;
        })
        .finally(() => {
          setIsMutating(false);
        });
    },
    [productId]
  );

  const value = useMemo(
    () => ({
      bundleView,
      links: Array.isArray(bundleView?.links) ? bundleView.links : [],
      maxLinks: bundleView?.maxLinks ?? 5,
      productName: bundleView?.productName || "",
      isLoading,
      isMutating,
      error,
      successMessage,
      addLink,
      removeLink,
      refreshLinks: () => fetchLinks(productId),
    }),
    [
      bundleView,
      isLoading,
      isMutating,
      error,
      successMessage,
      addLink,
      removeLink,
      fetchLinks,
      productId,
    ]
  );

  return (
    <AdminBundleContext.Provider value={value}>
      {children}
    </AdminBundleContext.Provider>
  );
}

export function useAdminBundle() {
  const ctx = useContext(AdminBundleContext);
  if (!ctx) {
    throw new Error("useAdminBundle must be used inside an AdminBundleProvider");
  }
  return ctx;
}
