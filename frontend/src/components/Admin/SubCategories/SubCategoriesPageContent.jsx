import React, { useState, useMemo, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { FiFolder, FiPlus, FiRefreshCw } from "react-icons/fi";
import { useSubCategory } from "../../../context/AdminSubCategoryContext";
import { useAdminProducts } from "../../../context/AdminProductContext";
import SubCategoriesKpis from "./SubCategoriesKpis";
import SubCategoriesBulkActions from "./SubCategoriesBulkActions";
import SubCategoriesTable from "./SubCategoriesTable";
import SubCategoryModal from "./SubCategoryModal";
import SubCategoryDeleteCautionModal from "./SubCategoryDeleteCautionModal";
import SubCategoryDetailsDrawer from "./SubCategoryDetailsDrawer";

export default function SubCategoriesPageContent() {
  const {
    subcategories = [],
    categories = [],
    loading = false,
    updating = false,
    toast = null,
    fetchSubcategories,
    createSubcategory,
    updateSubcategory,
    deleteSubcategory,
    bulkDeleteSubcategories,
    showToast,
  } = useSubCategory();

  let adminProductsContext = null;
  try {
    adminProductsContext = useAdminProducts();
  } catch {
    adminProductsContext = null;
  }
  const products = adminProductsContext?.products || [];

  // Selection state
  const [selected, setSelected] = useState([]);

  // Modals & Drawer state
  const [modalSubcategory, setModalSubcategory] = useState(null); // null = closed, {} = new, obj = edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [drawerSubcategory, setDrawerSubcategory] = useState(null);
  const [deleteCautionConfig, setDeleteCautionConfig] = useState(null);

  // Active count
  const activeCount = useMemo(() => {
    return subcategories.filter((s) => s.status === "Active").length;
  }, [subcategories]);

  // KPI computations
  const parentCategoriesCount = useMemo(() => {
    const set = new Set();
    subcategories.forEach((s) => s.parentCat && set.add(s.parentCat));
    return set.size;
  }, [subcategories]);

  const totalProductsCount = useMemo(() => {
    return subcategories.reduce((acc, s) => acc + (Number(s.productCount) || 0), 0);
  }, [subcategories]);

  // Selection handlers
  const handleSelectRow = (item) => {
    setSelected((prev) => {
      const exists = prev.some((s) => String(s.id) === String(item.id));
      if (exists) {
        return prev.filter((s) => String(s.id) !== String(item.id));
      }
      return [...prev, item];
    });
  };

  const handleSelectAll = (checked, pageItems) => {
    if (checked) {
      setSelected((prev) => {
        const prevIds = new Set(prev.map((s) => String(s.id)));
        const toAdd = pageItems.filter((item) => !prevIds.has(String(item.id)));
        return [...prev, ...toAdd];
      });
    } else {
      const pageIds = new Set(pageItems.map((item) => String(item.id)));
      setSelected((prev) => prev.filter((s) => !pageIds.has(String(s.id))));
    }
  };

  // API Action handlers using .then() only
  const handleRefresh = () => {
    fetchSubcategories()
      .then(() => {
        showToast("Refreshed", "Subcategories reloaded from catalog server.");
      })
      .catch((err) => {
        showToast("Refresh Error", err?.message || "Failed to reload subcategories.", "error");
      });
  };

  const handleOpenCreateModal = () => {
    setModalSubcategory(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (subcat) => {
    setModalSubcategory(subcat);
    setIsModalOpen(true);
  };

  const handleSaveModal = (payload) => {
    if (modalSubcategory && modalSubcategory.id) {
      // Update using .then() only
      updateSubcategory(modalSubcategory.id, payload)
        .then(() => {
          setIsModalOpen(false);
          setModalSubcategory(null);
          if (drawerSubcategory && drawerSubcategory.id === modalSubcategory.id) {
            setDrawerSubcategory((prev) => ({ ...prev, ...payload }));
          }
        })
        .catch((err) => {
          showToast("Update Error", err?.message || "Could not update subcategory.", "error");
        });
    } else {
      // Create using .then() only
      const targetCategory = categories.find((c) => c.name === payload.parentCat);
      const catId = targetCategory?.id || 1;
      createSubcategory(catId, payload)
        .then(() => {
          setIsModalOpen(false);
          setModalSubcategory(null);
        })
        .catch((err) => {
          showToast("Create Error", err?.message || "Could not create subcategory.", "error");
        });
    }
  };

  const handlePromptDelete = (subcat) => {
    setDeleteCautionConfig({
      item: subcat,
      items: [],
    });
  };

  const handlePromptBulkDelete = () => {
    if (selected.length === 0) return;
    setDeleteCautionConfig({
      item: null,
      items: selected,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteCautionConfig) return;

    if (deleteCautionConfig.items && deleteCautionConfig.items.length > 0) {
      // Bulk delete using .then() only
      bulkDeleteSubcategories(deleteCautionConfig.items)
        .then(() => {
          setSelected([]);
          setDeleteCautionConfig(null);
          if (
            drawerSubcategory &&
            deleteCautionConfig.items.some((i) => String(i.id) === String(drawerSubcategory.id))
          ) {
            setDrawerSubcategory(null);
          }
        })
        .catch((err) => {
          showToast("Bulk Delete Error", err?.message || "Failed to delete subcategories.", "error");
        });
    } else if (deleteCautionConfig.item) {
      // Single delete using .then() only
      const itemToDelete = deleteCautionConfig.item;
      deleteSubcategory(itemToDelete.id, itemToDelete.name)
        .then(() => {
          setSelected((prev) => prev.filter((s) => String(s.id) !== String(itemToDelete.id)));
          setDeleteCautionConfig(null);
          if (drawerSubcategory && String(drawerSubcategory.id) === String(itemToDelete.id)) {
            setDrawerSubcategory(null);
          }
        })
        .catch((err) => {
          showToast("Delete Error", err?.message || "Failed to remove subcategory.", "error");
        });
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-64px)] p-6 max-[768px]:p-3.5 bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-xs font-bold border transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${
            toast.type === "error"
              ? "bg-red-50 text-red-800 border-red-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          <div>
            <div className="font-extrabold">{toast.title}</div>
            <div className="text-[11px] font-normal opacity-90">{toast.message}</div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] flex items-center justify-center text-base">
              <FiFolder />
            </span>
            <h1 className="text-2xl font-extrabold text-[#191b23] m-0">
              Sub Categories
            </h1>
          </div>
          <p className="text-xs text-[#667085] m-0 mt-1">
            Manage Level-2 child subcategories, parent taxonomy links, and storefront URL paths
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="h-[38px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
            title="Refresh subcategories"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="h-[38px] px-4 rounded-lg bg-[#FD661D] hover:bg-[#e25510] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.22)]"
          >
            <FiPlus size={14} /> Add Sub Category
          </button>
        </div>
      </div>

      {/* Subcategory KPIs */}
      <SubCategoriesKpis
        totalSubcategories={subcategories.length}
        activeSubcategories={activeCount}
        parentCategoriesCount={parentCategoriesCount}
        totalProducts={totalProductsCount}
        loading={loading}
      />

      {/* Bulk actions */}
      <SubCategoriesBulkActions
        selectedCount={selected.length}
        onBulkDelete={handlePromptBulkDelete}
        onClearSelection={() => setSelected([])}
      />

      {/* Layout Grid: Table + Details Drawer */}
      <div
        className={`grid grid-cols-1 items-start gap-4 mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          drawerSubcategory
            ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(340px,0.78fr)]"
            : ""
        }`}
      >
        <div className="w-full min-w-0">
          <SubCategoriesTable
            subcategories={subcategories}
            categories={categories}
            loading={loading}
            selected={selected}
            drawer={drawerSubcategory}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            onViewSubCategory={(item) => setDrawerSubcategory(item)}
            onEditSubCategory={handleOpenEditModal}
            onDeleteSubCategory={handlePromptDelete}
            onOpenCreateModal={handleOpenCreateModal}
            onRefresh={handleRefresh}
          />
        </div>

        {/* Details Drawer */}
        <AnimatePresence>
          {drawerSubcategory && (
            <SubCategoryDetailsDrawer
              subcategory={drawerSubcategory}
              products={products}
              onClose={() => setDrawerSubcategory(null)}
              onEdit={(item) => {
                handleOpenEditModal(item);
              }}
              onDelete={(item) => {
                handlePromptDelete(item);
              }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <SubCategoryModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setModalSubcategory(null);
            }}
            onSave={handleSaveModal}
            subcategory={modalSubcategory}
            categories={categories}
            loading={updating}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Modal */}
      <AnimatePresence>
        {deleteCautionConfig && (
          <SubCategoryDeleteCautionModal
            isOpen={Boolean(deleteCautionConfig)}
            onClose={() => !updating && setDeleteCautionConfig(null)}
            onConfirm={handleConfirmDelete}
            item={deleteCautionConfig?.item}
            items={deleteCautionConfig?.items}
            loading={updating}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
