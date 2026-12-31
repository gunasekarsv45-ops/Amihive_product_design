import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { FiLayers, FiPlus, FiRefreshCw } from "react-icons/fi";
import { useAdminProducts } from "../../../context/AdminProductContext";
import CategoriesKpis from "./CategoriesKpis";
import CategoriesTable from "./CategoriesTable";
import CategoryDeleteCautionModal from "./CategoryDeleteCautionModal";
import CategoryDetailsDrawer from "./CategoryDetailsDrawer";
import AddCategoryModal from "../Products/AddCategoryModal";
import ProductsToast from "../Products/ProductsToast";
import {
  buildCategoryTaxonomy,
  buildCatalogPathTaxonomy,
} from "../Products/ProductsShared";

export default function CategoriesPageContent() {
  const {
    products,
    categories,
    subcategories,
    loading,
    updating,
    createCategory,
    updateCategory,
    deleteCategory,
    deleteSubcategory,
    fetchCatalogMeta,
    fetchProducts,
    toast: contextToast,
  } = useAdminProducts();

  const navigate = useNavigate();
  const [categoryTaxonomyState, setCategoryTaxonomyState] = useState(() =>
    buildCategoryTaxonomy(categories, subcategories)
  );
  const [catalogPathTaxonomyState, setCatalogPathTaxonomyState] = useState(() =>
    buildCatalogPathTaxonomy(categories, subcategories)
  );
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [deleteCautionConfig, setDeleteCautionConfig] = useState(null);
  const [drawer, setDrawer] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((title, message) => {
    setToast({ title, message });
    window.clearTimeout(window.__catToast);
    window.__catToast = window.setTimeout(() => setToast(null), 3000);
  }, []);

  // Sync categories into local taxonomy dynamically from live API data
  useEffect(() => {
    setCategoryTaxonomyState(buildCategoryTaxonomy(categories, subcategories));
    setCatalogPathTaxonomyState(buildCatalogPathTaxonomy(categories, subcategories));
  }, [categories, subcategories]);

  // Compute product count per category and subcategory.
  // - Parent category: counted by product.category ("Mens Watches")
  // - Subcategory: counted by product.catalogPath ("Mens Watches > Chronograph"),
  //   stored under the same full key the table looks up.
  const productCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      const cat = p.category ? String(p.category).trim() : "General";
      counts[cat] = (counts[cat] || 0) + 1;

      // Legacy: category saved as "Parent > Sub"
      if (cat.includes(">")) {
        const parts = cat.split(">").map((s) => s.trim());
        const parent = parts[0];
        const sub = parts[1];
        counts[parent] = (counts[parent] || 0) + 1;
        if (sub) {
          counts[sub] = (counts[sub] || 0) + 1;
        }
      }

      // Subcategory count from catalogPath ("Parent > Sub")
      const rawPath = p.catalogPath ? String(p.catalogPath) : "";
      if (rawPath.includes(">")) {
        const pathKey = rawPath
          .split(">")
          .map((s) => s.trim())
          .filter(Boolean)
          .join(" > ");
        // Skip when it is the same key already counted from category above
        if (pathKey && pathKey !== cat) {
          counts[pathKey] = (counts[pathKey] || 0) + 1;
        }
      }
    });
    return counts;
  }, [products]);

  // Total level 1 parent categories count
  const parentCategoriesCount = useMemo(() => {
    const set = new Set();
    categories.forEach((c) => c.name && set.add(c.name));
    Object.keys(categoryTaxonomyState).forEach((k) => set.add(k));
    return set.size;
  }, [categories, categoryTaxonomyState]);

  // Total level 2 subcategories count
  const subcategoriesCount = useMemo(() => {
    let count = 0;
    Object.values(categoryTaxonomyState).forEach((subs) => {
      if (Array.isArray(subs)) count += subs.length;
    });
    return count;
  }, [categoryTaxonomyState]);

  // Total catalog sections
  const sectionsCount = useMemo(() => {
    return Object.keys(catalogPathTaxonomyState).length;
  }, [catalogPathTaxonomyState]);

  // Handle Add Category
  const handleSaveCategory = ({
    categoryName,
    catalogSection,
    description,
    badgeTag = "Active",
    status = "Active",
    imageUrl = "",
    addToShowcase = true,
    showcaseStatus = "Published",
    showcaseDescription = "",
    sortOrder = 1,
  }) => {
    createCategory({
      name: categoryName,
      description: description || catalogSection || "",
      catalogSection: catalogSection || "General",
      badgeTag: badgeTag || "Active",
      status: status || "Active",
      active: status !== "Archived",
      imageUrl: imageUrl || "",
      addToShowcase,
      showcaseStatus,
      showcaseDescription: showcaseDescription || description || "",
      sortOrder: Number(sortOrder) || 1,
    })
      .then(() => {
        setCategoryTaxonomyState((prev) => {
          if (!prev[categoryName]) {
            return { ...prev, [categoryName]: [] };
          }
          return prev;
        });

        if (catalogSection) {
          setCatalogPathTaxonomyState((prev) => {
            if (!prev[catalogSection]) {
              return { ...prev, [catalogSection]: [] };
            }
            return prev;
          });
        }
        notify(
          "Category Created",
          `Parent category "${categoryName}" ${addToShowcase ? "and Showcase card" : ""} published.`
        );
      })
      .catch((err) => {
        notify("Category Error", err?.message || "Failed to add category.");
      });
  };

  // Handle Delete Prompt (Category or Subcategory)
  const handlePromptDeleteCategory = (item) => {
    setDeleteCautionConfig({
      item,
      isSubcategory: false,
    });
  };

  const handlePromptDeleteSubCategory = (item) => {
    setDeleteCautionConfig({
      item,
      isSubcategory: true,
    });
  };

  const handlePromptBulkDelete = (items, isSubcategory, onDone) => {
    setDeleteCautionConfig({
      items,
      isSubcategory,
      onDone,
    });
  };

  // Confirm Delete Handler
  const handleConfirmDelete = () => {
    if (!deleteCautionConfig) return;
    const { item, items, isSubcategory, onDone } = deleteCautionConfig;
    const targetItems = items && items.length > 0 ? items : item ? [item] : [];
    if (targetItems.length === 0) return;

    setIsDeleting(true);
    if (isSubcategory) {
      Promise.allSettled(
        targetItems.map((target) =>
          deleteSubcategory(target.id || target.name, target.name)
        )
      )
        .then(() => {
          setCategoryTaxonomyState((prev) => {
            const next = { ...prev };
            targetItems.forEach((target) => {
              if (target.parentCat && next[target.parentCat]) {
                next[target.parentCat] = next[target.parentCat].filter(
                  (s) => s !== target.name
                );
              }
            });
            return next;
          });
          setDeleteCautionConfig(null);
          if (targetItems.some((t) => t.id === drawer?.id || t.name === drawer?.name)) {
            setDrawer(null);
          }
          if (onDone) onDone();
          notify(
            "Subcategories Deleted",
            `${targetItems.length} subcategor${targetItems.length === 1 ? "y" : "ies"} removed.`
          );
        })
        .catch((err) => {
          notify("Delete Failed", err?.message || "Could not delete subcategories.");
        })
        .finally(() => {
          setIsDeleting(false);
        });
    } else {
      Promise.allSettled(
        targetItems.map((target) =>
          deleteCategory(target.id || target.name, target.name)
        )
      )
        .then(() => {
          setCategoryTaxonomyState((prev) => {
            const next = { ...prev };
            targetItems.forEach((target) => {
              delete next[target.name];
            });
            return next;
          });
          setDeleteCautionConfig(null);
          if (targetItems.some((t) => t.id === drawer?.id || t.name === drawer?.name)) {
            setDrawer(null);
          }
          if (onDone) onDone();
          notify(
            "Categories Deleted",
            `${targetItems.length} parent categor${targetItems.length === 1 ? "y" : "ies"} removed.`
          );
        })
        .catch((err) => {
          notify("Delete Failed", err?.message || "Could not delete categories.");
        })
        .finally(() => {
          setIsDeleting(false);
        });
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-64px)] p-6 max-[768px]:p-3.5 bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] grid place-items-center text-base">
              <FiLayers />
            </span>
            <h1 className="text-2xl font-extrabold text-[#191b23] m-0">
              Categories & Taxonomy
            </h1>
          </div>
          <p className="text-xs text-[#667085] m-0 mt-1">
            Manage parent categories, child subcategories, and storefront taxonomy routes
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            className="h-[38px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
            onClick={() => {
              fetchCatalogMeta();
              fetchProducts();
              notify("Refreshing", "Reloading catalog taxonomy from server...");
            }}
            title="Refresh categories"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>

          <button
            type="button"
            className="h-[38px] px-4 rounded-lg bg-[#fd661d] hover:bg-[#e25510] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.22)]"
            onClick={() => navigate("/categories/add")}
          >
            <FiPlus size={14} /> Add Category
          </button>
        </div>
      </div>

      {/* Categories KPIs */}
      <CategoriesKpis
        parentCategoriesCount={parentCategoriesCount}
        subcategoriesCount={subcategoriesCount}
        productsCount={products.length}
        sectionsCount={sectionsCount}
        loading={loading}
      />

      {/* Categories Content Split Layout (Table + Details Drawer) */}
      <div
        className={`grid grid-cols-1 items-start gap-4 mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          drawer
            ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(340px,0.78fr)]"
            : ""
        }`}
      >
        <div className="w-full min-w-0">
          <CategoriesTable
            categories={categories}
            subcategories={subcategories}
            categoryTaxonomy={categoryTaxonomyState}
            catalogPathTaxonomy={catalogPathTaxonomyState}
            productCounts={productCounts}
            loading={loading}
            drawer={drawer}
            onViewCategory={(cat) => setDrawer(cat)}
            onAddCategory={() => navigate("/categories/add")}
            onDeleteCategory={handlePromptDeleteCategory}
            onDeleteSubCategory={handlePromptDeleteSubCategory}
            onBulkDelete={handlePromptBulkDelete}
            onUpdateCategory={updateCategory}
            onRefresh={fetchCatalogMeta}
            onNotify={notify}
          />
        </div>

        {/* Category Details Drawer */}
        <AnimatePresence>
          {drawer && (
            <CategoryDetailsDrawer
              category={drawer}
              products={products}
              onClose={() => setDrawer(null)}
              onDeleteCategory={handlePromptDeleteCategory}
              onDeleteSubCategory={handlePromptDeleteSubCategory}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Add Category Modal */}
      <AnimatePresence>
        {addCategoryOpen && (
          <AddCategoryModal
            catalogPathTaxonomy={catalogPathTaxonomyState}
            onClose={() => setAddCategoryOpen(false)}
            onSave={handleSaveCategory}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Modal */}
      <AnimatePresence>
        {deleteCautionConfig && (
          <CategoryDeleteCautionModal
            item={deleteCautionConfig.item}
            items={deleteCautionConfig.items}
            isSubcategory={deleteCautionConfig.isSubcategory}
            loading={isDeleting || updating}
            onClose={() => !isDeleting && setDeleteCautionConfig(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <ProductsToast toast={toast || contextToast} onClose={() => setToast(null)} />
    </div>
  );
}