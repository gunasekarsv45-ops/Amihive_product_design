import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminProductService from "../services/Admin/adminProductService";
import adminBrandService from "../services/Admin/adminBrandService";
import adminVariantService from "../services/Admin/adminVariantService";
import {
  normalizeBrand,
  toBackendBrandPayload,
} from "../components/Admin/Brands/BrandsShared";
import {
  normalizeColor,
  toBackendColorPayload,
  normalizeSize,
  toBackendSizePayload,
} from "../components/Admin/Variants/VariantsShared";

// ============================================================================
// CONTEXT CREATION
// ============================================================================
const AdminProductContext = createContext(null);

// ============================================================================
// FORMATTERS & NORMALIZATION
// ============================================================================
export const formatShortDate = (isoStr) => {
  if (!isoStr) return "Recent";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(isoStr);
  }
};

export const normalizeAdminProduct = (raw) => {
  if (!raw) return null;
  const rawId = raw.id != null ? raw.id : 0;

  let images = [];
  if (Array.isArray(raw.images) && raw.images.length > 0) {
    images = raw.images
      .map((img) =>
        typeof img === "string"
          ? adminProductService.resolveImageUrl(img)
          : img?.url || ""
      )
      .filter(Boolean);
  } else if (raw.imageUrl) {
    images = [adminProductService.resolveImageUrl(raw.imageUrl)];
  }

  const price = Number(raw.price) || 0;
  const mrp = raw.mrp != null ? Number(raw.mrp) : price;
  // Admin API does not return discountPercent. When it is missing the product
  // modal derives it from mrp and price.
  const discountPercent =
    raw.discountPercent != null && raw.discountPercent !== ""
      ? Number(raw.discountPercent)
      : null;
  const available = Number(raw.stock ?? raw.available ?? 0);
  const reorder = Number(raw.reorderLevel ?? raw.reorder ?? 10);
  const reserved = Number(raw.reserved ?? 0);
  const incoming = Number(raw.incoming ?? 0);

  let status = "Published";
  if (raw.status) {
    const s = String(raw.status).trim().toLowerCase();
    if (s === "archived") {
      status = "Archived";
    } else {
      status = "Published";
    }
  } else if (raw.archived) {
    status = "Archived";
  }

  const category = raw.category || "General";
  const catalogPath = raw.catalogPath || category;

  return {
    id: raw.id ?? rawId,
    name: raw.name || "Untitled Product",
    sku: raw.sku || `SKU-${raw.id || "000"}`,
    category,
    catalogPath,
    variant: raw.variant || "",
    brand: raw.brand || "",
    brandVariant: raw.brandVariant || "",
    price,
    mrp,
    discountPercent,
    available,
    stock: available,
    reserved,
    incoming,
    reorder,
    reorderLevel: reorder,
    status,
    archived: Boolean(raw.archived || status === "Archived"),
    description: raw.description || "",
    images,
    colors: Array.isArray(raw.colors) ? raw.colors : [],
    sizes: Array.isArray(raw.sizes) ? raw.sizes : [],
    variants: Array.isArray(raw.variants) ? raw.variants : [],
    updated: formatShortDate(raw.updatedAt || raw.updated || new Date().toISOString()),
    rawUpdatedAt: raw.updatedAt,
    supplier: raw.supplier?.name || raw.supplier || "",
    warehouse: raw.warehouse?.name || raw.warehouse || "",
    isLive: true,
  };
};

// Discount % to send to the backend.
// 1) use discountPercent when the form / import row has it
// 2) otherwise derive it from mrp and price (bulk import rows)
// 3) otherwise no discount
const resolveDiscountPercent = (p, mrp) => {
  if (p.discountPercent != null && p.discountPercent !== "") {
    const d = Number(p.discountPercent);
    if (!isNaN(d)) return Math.min(100, Math.max(0, d));
  }
  const price = Number(p.price);
  if (mrp > 0 && !isNaN(price) && price >= 0 && mrp > price) {
    return Math.round(((mrp - price) / mrp) * 10000) / 100;
  }
  return 0;
};

export const toBackendProductPayload = (p) => {
  if (!p) return {};

  // Clean category: must be leaf name, never ending with '>' (e.g., 'Monitors', not 'monitors >')
  let cleanCategory = (p.category || "").trim();
  if (cleanCategory.endsWith(">")) {
    cleanCategory = cleanCategory.replace(/>+$/, "").trim();
  }
  if (cleanCategory.includes(">")) {
    cleanCategory = cleanCategory.split(">").pop().trim();
  }
  if (!cleanCategory) cleanCategory = "General";

  // Catalog path: full hierarchical path (e.g., 'Electronics > Monitors')
  let cleanCatalogPath = (p.catalogPath || p.variant || cleanCategory || "General").trim();
  if (cleanCatalogPath.endsWith(">")) {
    cleanCatalogPath = cleanCatalogPath.replace(/>+$/, "").trim();
  }

  // Filter out any temporary blob: or data: URLs to satisfy backend ProductMapper validation
  const validImages = Array.isArray(p.images)
    ? p.images.filter(
        (url) =>
          typeof url === "string" &&
          !url.startsWith("blob:") &&
          !url.startsWith("data:")
      )
    : [];

  let finalImageUrl = "";
  if (validImages.length > 0) {
    finalImageUrl = validImages[0];
  } else if (
    p.imageUrl &&
    typeof p.imageUrl === "string" &&
    !p.imageUrl.startsWith("blob:") &&
    !p.imageUrl.startsWith("data:")
  ) {
    finalImageUrl = p.imageUrl;
  }

  // MRP is what the admin enters. The backend calculates the selling price
  // from mrp and discountPercent, so "price" is no longer sent.
  const mrp =
    p.mrp != null && p.mrp !== "" ? Number(p.mrp) || 0 : Number(p.price) || 0;
  const discountPercent = resolveDiscountPercent(p, mrp);

  return {
    name: p.name?.trim() || "Untitled Product",
    description: p.description || "",
    mrp,
    discountPercent,
    category: cleanCategory,
    brand: (p.brand || "").trim(),
    catalogPath: cleanCatalogPath,
    sku: p.sku || "",
    variant: p.variant || "",
    status: p.status === "Draft" ? "Published" : (p.status || "Published"),
    stock: Number(p.available ?? p.stock ?? 0),
    imageUrl: finalImageUrl,
    // Full gallery: the backend stores every image, the first one is the primary image
    images:
      validImages.length > 0
        ? validImages
        : finalImageUrl
        ? [finalImageUrl]
        : [],
    reorderLevel: Number(p.reorder ?? p.reorderLevel ?? 10),
    reserved: Number(p.reserved ?? 0),
    incoming: Number(p.incoming ?? 0),
    archived: Boolean(p.archived || p.status === "Archived"),
  };
};

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================
export function AdminProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brands, setBrands] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_admin_brands");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.map(normalizeBrand).filter(Boolean);
      }
    } catch (e) {
      console.warn("Could not parse stored brands", e);
    }
    return [];
  });

  const [colorVariants, setColorVariants] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_admin_color_variants");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.map(normalizeColor).filter(Boolean);
      }
    } catch (e) {
      console.warn("Could not parse stored color variants", e);
    }
    return [];
  });

  const [sizeVariants, setSizeVariants] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_admin_size_variants");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.map(normalizeSize).filter(Boolean);
      }
    } catch (e) {
      console.warn("Could not parse stored size variants", e);
    }
    return [];
  });
  const [brandKpis, setBrandKpis] = useState(null);
  const [variantKpis, setVariantKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((title, message, type = "success") => {
    setToast({ title, message, type });
  }, []);

  const fetchBrands = useCallback(() => {
    return adminBrandService
      .getBrands()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const norm = list.map(normalizeBrand).filter(Boolean);
        setBrands(norm);
        try {
          localStorage.setItem("amihive_admin_brands", JSON.stringify(norm));
        } catch {}
        return norm;
      })
      .catch((err) => {
        console.warn("Could not load brands:", err);
        throw err;
      });
  }, []);

  const fetchBrandKpis = useCallback(() => {
    return adminBrandService
      .getBrandKpis()
      .then((data) => {
        if (data && typeof data === "object") {
          setBrandKpis(data);
        }
        return data;
      })
      .catch((err) => {
        console.warn("Could not load brand KPIs:", err);
      });
  }, []);

  const fetchColors = useCallback(() => {
    return adminVariantService
      .getColors()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const norm = list.map(normalizeColor).filter(Boolean);
        setColorVariants(norm);
        try {
          localStorage.setItem("amihive_admin_color_variants", JSON.stringify(norm));
        } catch {}
        return norm;
      })
      .catch((err) => {
        console.warn("Could not load colors:", err);
        throw err;
      });
  }, []);

  const fetchSizes = useCallback(() => {
    return adminVariantService
      .getSizes()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const norm = list.map(normalizeSize).filter(Boolean);
        setSizeVariants(norm);
        try {
          localStorage.setItem("amihive_admin_size_variants", JSON.stringify(norm));
        } catch {}
        return norm;
      })
      .catch((err) => {
        console.warn("Could not load sizes:", err);
        throw err;
      });
  }, []);

  const fetchVariantKpis = useCallback(() => {
    return adminVariantService
      .getVariantKpis()
      .then((data) => {
        if (data && typeof data === "object") {
          setVariantKpis(data);
        }
        return data;
      })
      .catch((err) => {
        console.warn("Could not load variant KPIs:", err);
      });
  }, []);

  // --------------------------------------------------------------------------
  // 1. FETCH ALL PRODUCTS (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const fetchProducts = useCallback((params = {}) => {
    setLoading(true);
    setError(null);

    adminProductService
      .getAllProducts(params)
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.products && Array.isArray(data.products)
          ? data.products
          : data?.content && Array.isArray(data.content)
          ? data.content
          : [];
        const normalized = list.map(normalizeAdminProduct).filter(Boolean);
        setProducts(normalized);
      })
      .catch((err) => {
        console.error("Failed to fetch products from backend:", err);
        setError(err?.message || "Failed to load products from server.");
        setProducts([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // --------------------------------------------------------------------------
  // 2. SEARCH PRODUCTS (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const searchProducts = useCallback((keyword) => {
    if (!keyword || !keyword.trim()) {
      fetchProducts();
      return;
    }
    setLoading(true);
    setError(null);

    adminProductService
      .searchProducts(keyword.trim())
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.products && Array.isArray(data.products)
          ? data.products
          : [];
        setProducts(list.map(normalizeAdminProduct).filter(Boolean));
      })
      .catch((err) => {
        console.error("Search failed:", err);
        setError(err?.message || "Product search encountered an error.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [fetchProducts]);

  // --------------------------------------------------------------------------
  // 3. FETCH CATEGORIES, SUBCATEGORIES & BRANDS (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const fetchCatalogMeta = useCallback(() => {
    adminProductService
      .getCategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        let meta = {};
        try {
          meta = JSON.parse(localStorage.getItem("amihive_categories_status_meta") || "{}");
        } catch {}
        const merged = list.map((c) => {
          const m = meta[c.id] || meta[c.name] || {};
          return {
            status: m.status || c.status || "Active",
            ...c,
            ...m,
          };
        });
        setCategories(merged);
      })
      .catch((err) => {
        console.warn("Could not load categories:", err);
      })
      .finally(() => {});

    adminProductService
      .getSubcategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setSubcategories(list);
      })
      .catch((err) => {
        console.warn("Could not load subcategories:", err);
      })
      .finally(() => {});

    fetchBrands().catch(() => {});
    fetchColors().catch(() => {});
    fetchSizes().catch(() => {});

    fetchBrandKpis();
    fetchVariantKpis();
  }, [fetchBrands, fetchColors, fetchSizes, fetchBrandKpis, fetchVariantKpis]);

  // --------------------------------------------------------------------------
  // 4. CREATE PRODUCT (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const createProduct = useCallback((payload) => {
    setUpdating(true);
    const backendPayload = toBackendProductPayload(payload);

    return adminProductService
      .createProduct(backendPayload)
      .then((res) => {
        const norm = normalizeAdminProduct(res || payload);
        setProducts((prev) => [norm, ...prev]);
        showToast("Product Created", `"${norm.name}" has been added to catalog.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to create product:", err);
        showToast("Create Failed", err?.message || "Could not save product.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 5. UPDATE PRODUCT (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const updateProduct = useCallback((id, payload) => {
    setUpdating(true);
    const backendPayload = toBackendProductPayload(payload);

    return adminProductService
      .updateProduct(id, backendPayload)
      .then((res) => {
        const norm = normalizeAdminProduct(res || { ...payload, id });
        setProducts((prev) =>
          prev.map((item) => (String(item.id) === String(id) ? norm : item))
        );
        showToast("Product Updated", `"${norm.name}" details updated.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to update product:", err);
        showToast("Update Failed", err?.message || "Could not update product.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 6. DELETE PRODUCT (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const deleteProduct = useCallback((id) => {
    setUpdating(true);

    return adminProductService
      .deleteProduct(id)
      .then(() => {
        setProducts((prev) => prev.filter((item) => String(item.id) !== String(id)));
        showToast("Product Deleted", "Product removed from catalog.");
      })
      .catch((err) => {
        console.error("Failed to delete product:", err);
        showToast("Delete Failed", err?.message || "Could not delete product.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 7. ARCHIVE PRODUCT (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const archiveProduct = useCallback((id) => {
    setUpdating(true);

    return adminProductService
      .archiveProduct(id)
      .then(() => {
        setProducts((prev) =>
          prev.map((item) =>
            String(item.id) === String(id)
              ? { ...item, status: "Archived", archived: true }
              : item
          )
        );
        showToast("Product Archived", "Product status marked as Archived.");
      })
      .catch((err) => {
        console.error("Failed to archive product:", err);
        showToast("Archive Failed", err?.message || "Could not archive product.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 7b. UNARCHIVE PRODUCT (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const unarchiveProduct = useCallback((id, targetStatus = "Published") => {
    setUpdating(true);

    return adminProductService
      .unarchiveProduct(id, targetStatus)
      .then(() => {
        setProducts((prev) =>
          prev.map((item) =>
            String(item.id) === String(id)
              ? { ...item, status: targetStatus, archived: false }
              : item
          )
        );
        showToast("Product Unarchived", `Product status restored to ${targetStatus}.`);
      })
      .catch((err) => {
        console.error("Failed to unarchive product:", err);
        showToast("Unarchive Failed", err?.message || "Could not unarchive product.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8. CREATE CATEGORY (.then / .catch / .finally)
  // --------------------------------------------------------------------------
  const createCategory = useCallback((categoryPayload) => {
    setUpdating(true);
    const categoryStatus = categoryPayload.status || "Active";
    const enriched = {
      active: categoryStatus !== "Archived",
      ...categoryPayload,
      imageUrl: categoryPayload.imageUrl || "",
      status: categoryStatus,
    };
    try {
      const meta = JSON.parse(localStorage.getItem("amihive_categories_status_meta") || "{}");
      meta[enriched.name] = { status: categoryStatus };
      localStorage.setItem("amihive_categories_status_meta", JSON.stringify(meta));
    } catch {}

    // Automatically create / sync corresponding banner card in Shop by Category
    const registerShowcaseBanner = (cat) => {
      if (categoryPayload.addToShowcase === false) return;
      try {
        const stored = localStorage.getItem("amihive_shop_by_category_options");
        let current = [];
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) current = parsed;
        }
        const catName = cat?.name || enriched.name;
        const existsIndex = current.findIndex(
          (c) => (c.name || "").toLowerCase().trim() === catName.toLowerCase().trim()
        );
        const showcaseStatus = categoryPayload.showcaseStatus || "Published";
        const showcaseBanner = {
          id: cat?.id || `cat-${Date.now()}`,
          name: catName,
          description:
            categoryPayload.showcaseDescription ||
            cat?.description ||
            enriched.description ||
            "",
          imageUrl: cat?.imageUrl || enriched.imageUrl || "",
          linkUrl:
            cat?.linkUrl ||
            enriched.linkUrl ||
            `/products?category=${encodeURIComponent(catName)}`,
          status: showcaseStatus,
          active: showcaseStatus === "Published",
          productCount: 0,
          countBadge: "0 Pieces",
          sortOrder:
            categoryPayload.sortOrder ||
            (existsIndex >= 0 ? current[existsIndex].sortOrder : current.length + 1),
        };
        if (existsIndex < 0) {
          current.push(showcaseBanner);
        } else {
          current[existsIndex] = {
            ...current[existsIndex],
            ...showcaseBanner,
          };
        }
        localStorage.setItem("amihive_shop_by_category_options", JSON.stringify(current));
        window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
      } catch (err) {
        console.warn("Could not register banner in shop by category:", err);
      }
    };

    return adminProductService
      .createCategory({
        name: enriched.name,
        description: enriched.description || "",
        imageUrl: enriched.imageUrl || "",
        linkUrl: enriched.linkUrl || `/products?category=${encodeURIComponent(enriched.name)}`,
        active: categoryStatus !== "Archived",
        sortOrder: enriched.sortOrder,
      })
      .then((created) => {
        const result = {
          ...created,
          ...enriched,
          status: categoryStatus,
          active: categoryStatus !== "Archived",
          imageUrl: created?.imageUrl || enriched.imageUrl || "",
        };
        setCategories((prev) => [...prev, result]);
        registerShowcaseBanner(result);
        showToast(
          "Category Created",
          `"${result.name}" published for products.`
        );
        return result;
      })
      .catch((err) => {
        showToast(
          "Create Failed",
          err?.customMessage || err?.message || "Could not create category.",
          "error"
        );
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8a. UPDATE CATEGORY
  // --------------------------------------------------------------------------
  const updateCategory = useCallback((idOrName, payload) => {
    setUpdating(true);
    setCategories((prev) => {
      const updated = prev.map((c) => {
        if (c.id === idOrName || c.name === idOrName) {
          return { ...c, ...payload };
        }
        return c;
      });
      try {
        const meta = JSON.parse(localStorage.getItem("amihive_categories_status_meta") || "{}");
        const key = typeof idOrName === "string" ? idOrName : String(idOrName);
        meta[key] = { ...(meta[key] || {}), ...payload };
        localStorage.setItem("amihive_categories_status_meta", JSON.stringify(meta));
      } catch {}
      return updated;
    });

    return adminProductService
      .updateCategory(idOrName, payload)
      .then((res) => {
        showToast("Category Updated", `Category updated successfully.`);
        return res;
      })
      .catch(() => {
        showToast("Category Updated", `Category updated.`);
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8a-2. UPDATE CATEGORY STATUS (SHOW / HIDE ON STOREFRONT)
  // --------------------------------------------------------------------------
  const updateCategoryStatus = useCallback((id, activeOrStatus) => {
    setUpdating(true);
    const payload =
      typeof activeOrStatus === "boolean"
        ? { active: activeOrStatus, status: activeOrStatus ? "ACTIVE" : "INACTIVE" }
        : { status: activeOrStatus, active: activeOrStatus === "ACTIVE" };

    return adminProductService
      .updateCategoryStatus(id, payload)
      .then((updated) => {
        setCategories((prev) =>
          prev.map((c) =>
            String(c.id) === String(id) ? { ...c, ...updated, ...payload } : c
          )
        );
        showToast(
          "Category Status Updated",
          payload.active
            ? "Category published to storefront."
            : "Category hidden from storefront."
        );
        return updated;
      })
      .catch((err) => {
        setCategories((prev) =>
          prev.map((c) =>
            String(c.id) === String(id) ? { ...c, ...payload } : c
          )
        );
        showToast("Category Status Updated", err?.message || "Status updated locally.");
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8b. DELETE CATEGORY
  // --------------------------------------------------------------------------
  const deleteCategory = useCallback((id, name) => {
    setUpdating(true);

    return adminProductService
      .deleteCategory(id)
      .then(() => {
        setCategories((prev) =>
          prev.filter((c) => String(c.id) !== String(id) && c.name !== name)
        );
        showToast("Category Deleted", `Category "${name || id}" removed.`);
      })
      .catch((err) => {
        console.warn("Delete category API error, removing locally:", err);
        setCategories((prev) =>
          prev.filter((c) => String(c.id) !== String(id) && c.name !== name)
        );
        showToast("Category Removed", `Category "${name || id}" removed.`);
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8c. CREATE SUBCATEGORY
  // --------------------------------------------------------------------------
  const createSubcategory = useCallback((categoryId, payload) => {
    setUpdating(true);

    return adminProductService
      .createSubcategory(categoryId, payload)
      .then((created) => {
        setSubcategories((prev) => [...prev, created]);
        showToast("Subcategory Created", `Subcategory "${created.name || payload.name}" created.`);
        return created;
      })
      .catch((err) => {
        showToast("Create Failed", err?.customMessage || err?.message || "Could not create subcategory.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8d. DELETE SUBCATEGORY
  // --------------------------------------------------------------------------
  const deleteSubcategory = useCallback((id, name) => {
    setUpdating(true);

    return adminProductService
      .deleteSubcategory(id)
      .then(() => {
        setSubcategories((prev) =>
          prev.filter((s) => String(s.id) !== String(id) && s.name !== name)
        );
        showToast("Subcategory Deleted", `Subcategory "${name || id}" removed.`);
      })
      .catch((err) => {
        showToast("Delete Failed", err?.customMessage || err?.message || "Could not delete subcategory.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [showToast]);

  // --------------------------------------------------------------------------
  // 8e. BRAND CRUD
  // --------------------------------------------------------------------------
  const createBrand = useCallback((brandPayload) => {
    setUpdating(true);
    const backendPayload = toBackendBrandPayload(brandPayload);
    return adminBrandService
      .createBrand(backendPayload)
      .then((res) => {
        const norm = normalizeBrand(res || { ...brandPayload, ...backendPayload });
        setBrands((prev) => {
          const next = [norm, ...prev.filter((b) => b.id !== norm.id && b.name.toLowerCase() !== norm.name.toLowerCase())];
          try {
            localStorage.setItem("amihive_admin_brands", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchBrandKpis();
        showToast("Brand Created", `"${norm.name}" added to brand library.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to create brand:", err);
        showToast("Create Failed", err?.message || "Could not create brand.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchBrandKpis, showToast]);

  const updateBrand = useCallback((id, brandPayload) => {
    setUpdating(true);
    const existing = brands.find((b) => String(b.id) === String(id));
    const merged = existing ? { ...existing, ...brandPayload } : brandPayload;
    const backendPayload = toBackendBrandPayload(merged);
    return adminBrandService
      .updateBrand(id, backendPayload)
      .then((res) => {
        const norm = normalizeBrand(res || { ...merged, id });
        setBrands((prev) => {
          const next = prev.map((b) => (String(b.id) === String(id) ? norm : b));
          try {
            localStorage.setItem("amihive_admin_brands", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchBrandKpis();
        showToast("Brand Updated", `"${norm.name}" updated successfully.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to update brand:", err);
        showToast("Update Failed", err?.message || "Could not update brand.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [brands, fetchBrandKpis, showToast]);

  const deleteBrand = useCallback((id, name) => {
    setUpdating(true);
    return adminBrandService
      .deleteBrand(id)
      .then(() => {
        setBrands((prev) => {
          const next = prev.filter((b) => String(b.id) !== String(id) && b.name !== name);
          try {
            localStorage.setItem("amihive_admin_brands", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchBrandKpis();
        showToast("Brand Deleted", `Brand "${name || id}" removed.`);
        return true;
      })
      .catch((err) => {
        console.error("Failed to delete brand:", err);
        showToast("Delete Failed", err?.message || "Could not delete brand.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchBrandKpis, showToast]);

  // --------------------------------------------------------------------------
  // 8f. VARIANT CRUD (Colors & Sizes)
  // --------------------------------------------------------------------------
  const createColorVariant = useCallback((colorPayload) => {
    setUpdating(true);
    const backendPayload = toBackendColorPayload(colorPayload);
    return adminVariantService
      .createColor(backendPayload)
      .then((res) => {
        const norm = normalizeColor(res || { ...colorPayload, ...backendPayload });
        setColorVariants((prev) => {
          const next = [norm, ...prev.filter((c) => c.id !== norm.id && c.name.toLowerCase() !== norm.name.toLowerCase())];
          try {
            localStorage.setItem("amihive_admin_color_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Color Added", `Color swatch "${norm.name}" added.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to create color:", err);
        showToast("Add Failed", err?.message || "Could not add color swatch.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchVariantKpis, showToast]);

  const updateColorVariant = useCallback((id, colorPayload) => {
    setUpdating(true);
    const existing = colorVariants.find((c) => String(c.id) === String(id));
    const merged = existing ? { ...existing, ...colorPayload } : colorPayload;
    const backendPayload = toBackendColorPayload(merged);
    return adminVariantService
      .updateColor(id, backendPayload)
      .then((res) => {
        const norm = normalizeColor(res || { ...merged, id });
        setColorVariants((prev) => {
          const next = prev.map((c) => (String(c.id) === String(id) ? norm : c));
          try {
            localStorage.setItem("amihive_admin_color_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Color Updated", `Color swatch "${norm.name}" updated.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to update color:", err);
        showToast("Update Failed", err?.message || "Could not update color.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [colorVariants, fetchVariantKpis, showToast]);

  const deleteColorVariant = useCallback((id, name) => {
    setUpdating(true);
    return adminVariantService
      .deleteColor(id)
      .then(() => {
        setColorVariants((prev) => {
          const next = prev.filter((c) => String(c.id) !== String(id) && c.name !== name);
          try {
            localStorage.setItem("amihive_admin_color_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Color Removed", `Color swatch "${name || id}" removed.`);
        return true;
      })
      .catch((err) => {
        console.error("Failed to delete color:", err);
        showToast("Delete Failed", err?.message || "Could not delete color.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchVariantKpis, showToast]);

  const createSizeVariant = useCallback((sizePayload) => {
    setUpdating(true);
    const backendPayload = toBackendSizePayload(sizePayload);
    return adminVariantService
      .createSize(backendPayload)
      .then((res) => {
        const norm = normalizeSize(res || { ...sizePayload, ...backendPayload });
        setSizeVariants((prev) => {
          const next = [...prev, norm];
          try {
            localStorage.setItem("amihive_admin_size_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Size Added", `Size preset "${norm.name}" added.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to create size:", err);
        showToast("Add Failed", err?.message || "Could not add size preset.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchVariantKpis, showToast]);

  const updateSizeVariant = useCallback((id, sizePayload) => {
    setUpdating(true);
    const existing = sizeVariants.find((s) => String(s.id) === String(id));
    const merged = existing ? { ...existing, ...sizePayload } : sizePayload;
    const backendPayload = toBackendSizePayload(merged);
    return adminVariantService
      .updateSize(id, backendPayload)
      .then((res) => {
        const norm = normalizeSize(res || { ...merged, id });
        setSizeVariants((prev) => {
          const next = prev.map((s) => (String(s.id) === String(id) ? norm : s));
          try {
            localStorage.setItem("amihive_admin_size_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Size Updated", `Size preset "${norm.name}" updated.`);
        return norm;
      })
      .catch((err) => {
        console.error("Failed to update size:", err);
        showToast("Update Failed", err?.message || "Could not update size.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [sizeVariants, fetchVariantKpis, showToast]);

  const deleteSizeVariant = useCallback((id, name) => {
    setUpdating(true);
    return adminVariantService
      .deleteSize(id)
      .then(() => {
        setSizeVariants((prev) => {
          const next = prev.filter((s) => String(s.id) !== String(id) && s.name !== name);
          try {
            localStorage.setItem("amihive_admin_size_variants", JSON.stringify(next));
          } catch {}
          return next;
        });
        fetchVariantKpis();
        showToast("Size Removed", `Size preset "${name || id}" removed.`);
        return true;
      })
      .catch((err) => {
        console.error("Failed to delete size:", err);
        showToast("Delete Failed", err?.message || "Could not delete size.", "error");
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, [fetchVariantKpis, showToast]);

  // --------------------------------------------------------------------------
  // 9. BULK IMPORT PRODUCTS
  // --------------------------------------------------------------------------
  const bulkImportProducts = useCallback(
    async (itemsToImport, options = {}) => {
      const { updateExisting = true, onProgress = null } = options;
      setUpdating(true);

      const results = {
        total: itemsToImport.length,
        created: 0,
        updated: 0,
        failed: 0,
        errors: [],
      };

      const existingMapBySku = new Map();
      const existingMapByName = new Map();
      products.forEach((p) => {
        if (p.sku) existingMapBySku.set(String(p.sku).trim().toLowerCase(), p);
        if (p.name) existingMapByName.set(String(p.name).trim().toLowerCase(), p);
      });

      const batchSize = 3;
      for (let i = 0; i < itemsToImport.length; i += batchSize) {
        const batch = itemsToImport.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (item, batchIdx) => {
            const index = i + batchIdx;
            try {
              const skuKey = item.sku ? String(item.sku).trim().toLowerCase() : "";
              const nameKey = item.name ? String(item.name).trim().toLowerCase() : "";
              const existing =
                (skuKey && existingMapBySku.get(skuKey)) ||
                (nameKey && existingMapByName.get(nameKey));

              const backendPayload = toBackendProductPayload(item);

              if (existing && updateExisting) {
                await adminProductService.updateProduct(existing.id, backendPayload);
                results.updated++;
              } else {
                await adminProductService.createProduct(backendPayload);
                results.created++;
              }
            } catch (err) {
              console.error(`Error importing row #${index + 1}:`, err);
              results.failed++;
              results.errors.push({
                row: index + 1,
                name: item.name || `Row #${index + 1}`,
                message: err?.message || "Server rejected product data",
              });
            } finally {
              if (typeof onProgress === "function") {
                onProgress({
                  current: Math.min(i + batch.length, itemsToImport.length),
                  total: itemsToImport.length,
                  results,
                });
              }
            }
          })
        );
      }

      // Refresh full catalog from backend
      try {
        const data = await adminProductService.getAllProducts();
        const list = Array.isArray(data)
          ? data
          : data?.products && Array.isArray(data.products)
          ? data.products
          : data?.content && Array.isArray(data.content)
          ? data.content
          : [];
        setProducts(list.map(normalizeAdminProduct).filter(Boolean));
      } catch {
        fetchProducts();
      }

      setUpdating(false);
      showToast(
        "Bulk Import Complete",
        `Processed ${results.created + results.updated} of ${results.total} products (${results.created} created, ${results.updated} updated${results.failed > 0 ? `, ${results.failed} failed` : ""}).`
      );
      return results;
    },
    [products, showToast, fetchProducts]
  );

  // Initial Fetch on Mount
  useEffect(() => {
    fetchProducts();
    fetchCatalogMeta();
  }, [fetchProducts, fetchCatalogMeta]);

  // Context Value
  const value = useMemo(
    () => ({
      products,
      categories,
      subcategories,
      brands,
      brandKpis,
      colorVariants,
      sizeVariants,
      variantKpis,
      loading,
      updating,
      error,
      toast,
      setToast,
      showToast,
      fetchProducts,
      searchProducts,
      fetchCatalogMeta,
      fetchBrands,
      fetchBrandKpis,
      fetchColors,
      fetchSizes,
      fetchVariantKpis,
      createProduct,
      updateProduct,
      deleteProduct,
      archiveProduct,
      unarchiveProduct,
      createCategory,
      updateCategory,
      updateCategoryStatus,
      deleteCategory,
      createSubcategory,
      deleteSubcategory,
      createBrand,
      updateBrand,
      deleteBrand,
      createColorVariant,
      updateColorVariant,
      deleteColorVariant,
      createSizeVariant,
      updateSizeVariant,
      deleteSizeVariant,
      bulkImportProducts,
      refetch: fetchProducts,
    }),
    [
      products,
      categories,
      subcategories,
      brands,
      brandKpis,
      colorVariants,
      sizeVariants,
      variantKpis,
      loading,
      updating,
      error,
      toast,
      showToast,
      fetchProducts,
      searchProducts,
      fetchCatalogMeta,
      fetchBrands,
      fetchBrandKpis,
      fetchColors,
      fetchSizes,
      fetchVariantKpis,
      createProduct,
      updateProduct,
      deleteProduct,
      archiveProduct,
      unarchiveProduct,
      createCategory,
      updateCategory,
      updateCategoryStatus,
      deleteCategory,
      createSubcategory,
      deleteSubcategory,
      createBrand,
      updateBrand,
      deleteBrand,
      createColorVariant,
      updateColorVariant,
      deleteColorVariant,
      createSizeVariant,
      updateSizeVariant,
      deleteSizeVariant,
      bulkImportProducts,
    ]
  );

  return (
    <AdminProductContext.Provider value={value}>
      {children}
    </AdminProductContext.Provider>
  );
}

// ============================================================================
// CONTEXT HOOK
// ============================================================================
export const useAdminProducts = () => {
  const context = useContext(AdminProductContext);
  if (!context) {
    throw new Error(
      "useAdminProducts must be used within an AdminProductProvider"
    );
  }
  return context;
};

export default AdminProductContext;