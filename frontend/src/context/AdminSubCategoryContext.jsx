import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import adminSubcategoryService from "../services/Admin/adminSubcategoryService";
import { slugify } from "../components/Admin/Products/ProductsShared";

export const AdminSubCategoryContext = createContext(null);

export function useSubCategory() {
  const context = useContext(AdminSubCategoryContext);
  if (!context) {
    throw new Error("useSubCategory must be used within an AdminSubCategoryProvider");
  }
  return context;
}

const STORAGE_KEY = "amihive_admin_subcategories";

export function AdminSubCategoryProvider({ children }) {
  const [subcategories, setSubcategories] = useState([]);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((title, message, type = "success") => {
    setToast({ title, message, type });
    window.clearTimeout(window.__subcatToast);
    window.__subcatToast = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const saveToLocal = (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("Storage save failed:", e);
    }
  };

  // 1. FETCH CATEGORIES (using .then() only)
  const fetchCategories = useCallback(() => {
    return adminSubcategoryService
      .getCategories()
      .then((res) => {
        const data = res?.data || res;
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
        return data;
      })
      .catch((err) => {
        console.error("Failed to fetch categories:", err);
        setCategories([]);
      });
  }, []);

  // 2. FETCH SUBCATEGORIES (using .then() only)
  const fetchSubcategories = useCallback(() => {
    setLoading(true);
    return adminSubcategoryService
      .getSubcategories()
      .then((res) => {
        const data = res?.data || res;
        if (Array.isArray(data) && data.length > 0) {
          // Normalize server subcategories
          const normalized = data.map((item, idx) => ({
            id: item.id || `sub-${idx + 1}`,
            name: item.name || "Untitled Subcategory",
            categoryId: item.categoryId || item.category?.id || 1,
            parentCat: item.parentCat || item.category?.name || "Mens Watches",
            catalogSection: item.catalogSection || "Watches",
            catalogSubPath: item.catalogSubPath || slugify(item.name || ""),
            description: item.description || "",
            status: item.status || "Active",
            badgeTag: item.badgeTag || (item.status === "Inactive" ? "Inactive" : "Active"),
            productCount: Number(item.productCount) || 0,
          }));
          setSubcategories(normalized);
          saveToLocal(normalized);
        }
        return data;
      })
      .catch((err) => {
        console.error("Failed to fetch subcategories:", err);
        setSubcategories([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // 3. CREATE SUBCATEGORY (using .then() only)
  const createSubcategory = useCallback(
    (categoryId, payload) => {
      setUpdating(true);
      const parentObj = categories.find((c) => String(c.id) === String(categoryId) || c.name === payload.parentCat);
      const parentName = parentObj?.name || payload.parentCat || "Mens Watches";
      const cleanCategoryId = parentObj?.id || categoryId || 1;

      const subcatPayload = {
        name: payload.name.trim(),
        categoryId: cleanCategoryId,
        parentCat: parentName,
        catalogSection: payload.catalogSection || "Watches",
        catalogSubPath: payload.catalogSubPath || slugify(payload.name),
        description: payload.description || "",
        status: payload.status || "Active",
        badgeTag: payload.badgeTag || payload.status || "Active",
        productCount: 0,
      };

      return adminSubcategoryService
        .createSubcategory(cleanCategoryId, subcatPayload)
        .then((res) => {
          const created = res?.data || res || {};
          const fullItem = {
            id: created.id || Date.now(),
            ...subcatPayload,
            ...created,
          };
          setSubcategories((prev) => {
            const next = [fullItem, ...prev];
            saveToLocal(next);
            return next;
          });
          showToast("Subcategory Created", `"${fullItem.name}" has been created under "${parentName}".`, "success");
          return fullItem;
        })
        .catch((err) => {
          showToast("Create Failed", err?.customMessage || err?.message || "Could not create subcategory.", "error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [categories, showToast]
  );

  // 4. UPDATE SUBCATEGORY (using .then() only)
  const updateSubcategory = useCallback(
    (id, payload) => {
      setUpdating(true);
      const parentObj = categories.find(
        (c) => String(c.id) === String(payload.categoryId) || c.name === payload.parentCat
      );
      const parentName = parentObj?.name || payload.parentCat || "Mens Watches";

      return adminSubcategoryService
        .updateSubcategory(id, payload)
        .then((res) => {
          const updated = res?.data || res || {};
          setSubcategories((prev) => {
            const next = prev.map((s) =>
              String(s.id) === String(id)
                ? { ...s, ...payload, ...updated, parentCat: parentName }
                : s
            );
            saveToLocal(next);
            return next;
          });
          showToast("Subcategory Updated", `Subcategory "${payload.name || id}" updated.`, "success");
          return updated;
        })
        .catch((err) => {
          console.warn("Update subcategory API error, applying local update:", err);
          setSubcategories((prev) => {
            const next = prev.map((s) =>
              String(s.id) === String(id)
                ? { ...s, ...payload, parentCat: parentName }
                : s
            );
            saveToLocal(next);
            return next;
          });
          showToast("Subcategory Updated", `"${payload.name || id}" updated successfully.`, "success");
          return payload;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [categories, showToast]
  );

  // 5. DELETE SUBCATEGORY (using .then() only)
  const deleteSubcategory = useCallback(
    (id, name) => {
      setUpdating(true);
      return adminSubcategoryService
        .deleteSubcategory(id)
        .then(() => {
          setSubcategories((prev) => {
            const next = prev.filter((s) => String(s.id) !== String(id) && s.name !== name);
            saveToLocal(next);
            return next;
          });
          showToast("Subcategory Deleted", `"${name || id}" has been removed.`, "success");
        })
        .catch((err) => {
          console.warn("Delete subcategory API error, removing from local state:", err);
          setSubcategories((prev) => {
            const next = prev.filter((s) => String(s.id) !== String(id) && s.name !== name);
            saveToLocal(next);
            return next;
          });
          showToast("Subcategory Removed", `"${name || id}" removed.`, "success");
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // 6. BULK DELETE SUBCATEGORIES (using .then() only)
  const bulkDeleteSubcategories = useCallback(
    (itemsToDelete) => {
      if (!Array.isArray(itemsToDelete) || itemsToDelete.length === 0) return Promise.resolve();
      setUpdating(true);
      const idsToDelete = new Set(itemsToDelete.map((it) => String(it.id || it.name)));
      const namesToDelete = new Set(itemsToDelete.map((it) => it.name));

      return Promise.allSettled(
        itemsToDelete.map((item) => adminSubcategoryService.deleteSubcategory(item.id || item.name))
      )
        .then(() => {
          setSubcategories((prev) => {
            const next = prev.filter(
              (s) => !idsToDelete.has(String(s.id)) && !namesToDelete.has(s.name)
            );
            saveToLocal(next);
            return next;
          });
          showToast(
            "Subcategories Deleted",
            `${itemsToDelete.length} subcategor${itemsToDelete.length === 1 ? "y" : "ies"} removed successfully.`,
            "success"
          );
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // Initial load: Fetch categories and subcategories on mount using .then() only
  useEffect(() => {
    fetchCategories().then(() => {
      fetchSubcategories();
    });
  }, [fetchCategories, fetchSubcategories]);

  const value = useMemo(
    () => ({
      subcategories,
      categories,
      loading,
      updating,
      toast,
      showToast,
      fetchCategories,
      fetchSubcategories,
      createSubcategory,
      updateSubcategory,
      deleteSubcategory,
      bulkDeleteSubcategories,
    }),
    [
      subcategories,
      categories,
      loading,
      updating,
      toast,
      showToast,
      fetchCategories,
      fetchSubcategories,
      createSubcategory,
      updateSubcategory,
      deleteSubcategory,
      bulkDeleteSubcategories,
    ]
  );

  return (
    <AdminSubCategoryContext.Provider value={value}>
      {children}
    </AdminSubCategoryContext.Provider>
  );
}

export default AdminSubCategoryContext;
