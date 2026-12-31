import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { FiPlus, FiRefreshCw } from "react-icons/fi";
import { useAdminProducts } from "../../../context/AdminProductContext";
import VariantsKpis from "./VariantsKpis";
import VariantsFilters from "./VariantsFilters";
import VariantsBulkActions from "./VariantsBulkActions";
import VariantsTable from "./VariantsTable";
import VariantMatrixGenerator from "./VariantMatrixGenerator";
import AddColorModal from "./AddColorModal";
import AddSizeModal from "./AddSizeModal";
import VariantDeleteCautionModal from "./VariantDeleteCautionModal";
import MasterToast from "../Universal/MasterToast";

export default function VariantsPageContent() {
  const {
    products = [],
    colorVariants = [],
    sizeVariants = [],
    variantKpis = null,
    loading = false,
    createColorVariant,
    updateColorVariant,
    deleteColorVariant,
    createSizeVariant,
    updateSizeVariant,
    deleteSizeVariant,
    fetchColors,
    fetchSizes,
    fetchVariantKpis,
    fetchCatalogMeta,
  } = useAdminProducts();

  const [activeTab, setActiveTab] = useState("All Variants");
  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("All Groups");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selected, setSelected] = useState([]);

  // Modals
  const [colorModalItem, setColorModalItem] = useState(null);
  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [sizeModalItem, setSizeModalItem] = useState(null);
  const [defaultSizeGroup, setDefaultSizeGroup] = useState("Clothes & Apparel");
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [deleteCautionConfig, setDeleteCautionConfig] = useState(null); // { item, items }
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((title, message, type = "success") => {
    setToast({ title, message, type });
    window.clearTimeout(window.__varToast);
    window.__varToast = window.setTimeout(() => setToast(null), 3500);
  }, []);

  // Initial load: GET /admin/colors, GET /admin/sizes, GET /admin/variant-attributes/kpis
  useEffect(() => {
    if (fetchColors) fetchColors().catch(() => {});
    if (fetchSizes) fetchSizes().catch(() => {});
    if (fetchVariantKpis) fetchVariantKpis().catch(() => {});
  }, [fetchColors, fetchSizes, fetchVariantKpis]);

  // Compute product count per variant name (fallback if backend usageCount is not yet populated)
  const productCounts = useMemo(() => {
    const map = {};
    (products || []).forEach((p) => {
      if (Array.isArray(p.colors)) {
        p.colors.forEach((c) => {
          const key = (c.name || c).toLowerCase();
          map[key] = (map[key] || 0) + 1;
        });
      }
      if (Array.isArray(p.sizes)) {
        p.sizes.forEach((s) => {
          const key = (s.name || s).toLowerCase();
          map[key] = (map[key] || 0) + 1;
        });
      }
    });
    return map;
  }, [products]);

  // Unified items list (All Variants tab joins colors and sizes)
  const allItems = useMemo(() => {
    const cItems = colorVariants.map((c) => ({
      id: c.id,
      kind: "color",
      name: c.name,
      hex: c.hexCode || c.hex,
      hexCode: c.hexCode || c.hex,
      code: c.hexCode || c.hex,
      group: "Color Swatches",
      categoryGroup: "Color Swatches",
      status: c.status || "Active",
      usageCount: c.usageCount,
      description: c.description || "",
      raw: c,
    }));
    const sItems = sizeVariants.map((s) => ({
      id: s.id,
      kind: "size",
      name: s.name,
      hex: null,
      code: s.skuSuffix || s.code || s.name,
      skuSuffix: s.skuSuffix || s.code || s.name,
      group: s.categoryGroup || s.group || "Clothes & Apparel",
      categoryGroup: s.categoryGroup || s.group || "Clothes & Apparel",
      status: s.status || "Active",
      usageCount: s.usageCount,
      description: s.description || "",
      raw: s,
    }));
    return [...cItems, ...sItems];
  }, [colorVariants, sizeVariants]);

  // Tab counts
  const tabCounts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    allItems.forEach((i) => {
      if (i.status === "Active") active++;
      else inactive++;
    });
    return {
      "All Variants": allItems.length,
      "Color Swatches": colorVariants.length,
      "Sizes & Specs": sizeVariants.length,
      Active: active,
      Inactive: inactive,
      "Matrix Simulator": 0,
    };
  }, [allItems, colorVariants, sizeVariants]);

  // Group filter options
  const groupOptions = useMemo(() => {
    const set = new Set();
    set.add("Color Swatches");
    sizeVariants.forEach((s) => {
      const grp = s.categoryGroup || s.group;
      if (grp) set.add(grp);
    });
    return ["All Groups", ...Array.from(set)];
  }, [sizeVariants]);

  // Filtered items on the loaded list
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      // Tab filter
      if (activeTab === "Color Swatches" && item.kind !== "color") return false;
      if (activeTab === "Sizes & Specs" && item.kind !== "size") return false;
      if (activeTab === "Active" && item.status !== "Active") return false;
      if (activeTab === "Inactive" && item.status === "Active") return false;

      // Group filter
      if (
        groupFilter !== "All Groups" &&
        (item.categoryGroup || item.group) !== groupFilter
      ) {
        return false;
      }

      // Status filter dropdown
      if (statusFilter !== "All Status" && item.status !== statusFilter) {
        return false;
      }

      // Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (item.name || "").toLowerCase().includes(q);
        const matchCode = (item.code || "").toLowerCase().includes(q);
        const matchGroup = (item.categoryGroup || item.group || "").toLowerCase().includes(q);
        const matchHex = (item.hex || "").toLowerCase().includes(q);
        const matchDesc = (item.description || "").toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchGroup && !matchHex && !matchDesc) {
          return false;
        }
      }

      return true;
    });
  }, [allItems, activeTab, groupFilter, statusFilter, searchQuery]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (fetchColors) await fetchColors();
      if (fetchSizes) await fetchSizes();
      if (fetchVariantKpis) await fetchVariantKpis();
      showToast("Variants Refreshed", "Loaded latest variant attributes and KPI metrics.");
    } catch (err) {
      showToast("Refresh Failed", err?.message || "Could not refresh variants.", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handlers for Colors
  const handleOpenAddColor = () => {
    setColorModalItem(null);
    setIsColorModalOpen(true);
  };

  const handleOpenEditColor = (item) => {
    setColorModalItem(item);
    setIsColorModalOpen(true);
  };

  const handleSaveColor = async (payload) => {
    if (colorModalItem?.id) {
      try {
        const res = await updateColorVariant(colorModalItem.id, payload);
        showToast("Color Updated", `"${res?.name || payload.name}" swatch updated successfully.`);
        setIsColorModalOpen(false);
      } catch (err) {
        showToast("Update Failed", err?.message || "Could not update color.", "error");
        throw err;
      }
    } else {
      try {
        const res = await createColorVariant(payload);
        showToast("Color Added", `"${res?.name || payload.name}" swatch added to palette.`);
        setIsColorModalOpen(false);
      } catch (err) {
        showToast("Add Failed", err?.message || "Could not add color.", "error");
        throw err;
      }
    }
  };

  // Handlers for Sizes
  const handleOpenAddSize = (grp = "Clothes & Apparel") => {
    setSizeModalItem(null);
    setDefaultSizeGroup(grp);
    setIsSizeModalOpen(true);
  };

  const handleOpenEditSize = (item) => {
    setSizeModalItem(item);
    setDefaultSizeGroup(item.categoryGroup || item.group || "Clothes & Apparel");
    setIsSizeModalOpen(true);
  };

  const handleSaveSize = async (payload) => {
    if (sizeModalItem?.id) {
      try {
        const res = await updateSizeVariant(sizeModalItem.id, payload);
        showToast("Size Updated", `"${res?.name || payload.name}" preset updated successfully.`);
        setIsSizeModalOpen(false);
      } catch (err) {
        showToast("Update Failed", err?.message || "Could not update size.", "error");
        throw err;
      }
    } else {
      try {
        const res = await createSizeVariant(payload);
        showToast("Size Added", `"${res?.name || payload.name}" added to ${payload.categoryGroup || payload.group}.`);
        setIsSizeModalOpen(false);
      } catch (err) {
        showToast("Add Failed", err?.message || "Could not add size.", "error");
        throw err;
      }
    }
  };

  // Generic Edit/Delete router for table row actions
  const handleEditItem = (item) => {
    if (item.kind === "color") {
      handleOpenEditColor(item.raw);
    } else {
      handleOpenEditSize(item.raw);
    }
  };

  const handleDeleteItem = (item) => {
    setDeleteCautionConfig({ item });
  };

  const handleConfirmDelete = async () => {
    if (!deleteCautionConfig) return;
    setIsDeleting(true);
    const targetItems = deleteCautionConfig.items || [deleteCautionConfig.item];
    try {
      await Promise.all(
        targetItems.map((item) => {
          if (item.kind === "color") {
            return deleteColorVariant(item.id, item.name);
          } else {
            return deleteSizeVariant(item.id, item.name || "Size");
          }
        })
      );
      const deletedIds = new Set(targetItems.map((i) => i.id));
      setSelected((prev) => prev.filter((id) => !deletedIds.has(id)));
      showToast(
        "Variant(s) Deleted",
        `${targetItems.length} variant${targetItems.length > 1 ? "s" : ""} removed successfully.`
      );
      setDeleteCautionConfig(null);
    } catch (err) {
      showToast("Delete Failed", err?.message || "Could not delete variants.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Selection handlers
  const handleToggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = (checked) => {
    setSelected(checked ? filteredItems.map((i) => i.id) : []);
  };

  const handleClearSelection = () => {
    if (selected.length === 0) {
      showToast("No selection", "No variants are currently selected.", "error");
      return;
    }
    setSelected([]);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setGroupFilter("All Groups");
    setStatusFilter("All Status");
  };

  // Bulk actions: PUT each selected item with full data and new status
  const handleBulkSetActive = async () => {
    if (selected.length === 0) return;
    try {
      const selectedMap = new Map(allItems.map((i) => [i.id, i]));
      await Promise.all(
        selected.map((id) => {
          const item = selectedMap.get(id);
          const raw = item?.raw || {};
          if (item?.kind === "color") {
            return updateColorVariant(id, { ...raw, status: "Active" });
          } else {
            return updateSizeVariant(id, { ...raw, status: "Active" });
          }
        })
      );
      showToast("Variants Activated", `${selected.length} variant(s) marked Active.`);
      setSelected([]);
    } catch (err) {
      showToast("Bulk Error", err?.message || "Failed to activate some variants.", "error");
    }
  };

  const handleBulkSetInactive = async () => {
    if (selected.length === 0) return;
    try {
      const selectedMap = new Map(allItems.map((i) => [i.id, i]));
      await Promise.all(
        selected.map((id) => {
          const item = selectedMap.get(id);
          const raw = item?.raw || {};
          if (item?.kind === "color") {
            return updateColorVariant(id, { ...raw, status: "Inactive" });
          } else {
            return updateSizeVariant(id, { ...raw, status: "Inactive" });
          }
        })
      );
      showToast("Variants Inactivated", `${selected.length} variant(s) marked Inactive.`);
      setSelected([]);
    } catch (err) {
      showToast("Bulk Error", err?.message || "Failed to update variant status.", "error");
    }
  };

  const handleBulkDelete = () => {
    if (selected.length === 0) return;
    const targetItems = allItems.filter((i) => selected.includes(i.id));
    if (targetItems.length === 0) return;
    setDeleteCautionConfig({ items: targetItems });
  };

  // CSV Export
  const exportCsv = (items, filenamePrefix = "variants") => {
    if (items.length === 0) {
      showToast("Export Notice", "No variants available to export.", "error");
      return;
    }
    const headers = [
      "ID",
      "Type",
      "Name",
      "Code / Suffix / Hex",
      "Category Group",
      "Status",
      "Catalog Usage",
      "Description",
    ];
    const rows = items.map((i) => [
      i.id,
      i.kind === "color" ? "Color Swatch" : "Size / Spec",
      `"${(i.name || "").replace(/"/g, '""')}"`,
      i.code || i.hex || i.skuSuffix || "",
      `"${(i.categoryGroup || i.group || "").replace(/"/g, '""')}"`,
      i.status || "Active",
      i.usageCount != null ? i.usageCount : (productCounts[i.name?.toLowerCase()] || 0),
      `"${(i.description || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filenamePrefix}_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Export Complete", `Exported ${items.length} variant(s) to CSV.`);
  };

  const handleExportFiltered = () => {
    exportCsv(filteredItems, "variants_filtered");
  };

  const handleBulkExport = () => {
    const selectedItems = filteredItems.filter((i) => selected.includes(i.id));
    exportCsv(selectedItems, "variants_selected");
  };

  return (
    <div className="w-full p-6 max-[768px]:p-3 font-['Manrope',system-ui,sans-serif]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <MasterToast
            title={toast.title}
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="flex items-center justify-between gap-3 mb-5 max-[640px]:flex-col max-[640px]:items-start">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-[#191b23] tracking-tight m-0">
              Variants & Specifications
            </h1>
            <span className="text-xs font-bold text-[#0056c3] bg-[#eff6ff] px-2.5 py-0.5 rounded-full border border-[#bfdbfe]">
              {colorVariants.length} Colors &bull; {sizeVariants.length} Sizes
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 m-0">
            Manage product color swatches, size presets, and automated matrix generator rules.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleRefresh}
            title="Refresh Variants"
          >
            <FiRefreshCw size={13} className={loading || isRefreshing ? "animate-spin" : ""} />
            <span className="max-[640px]:hidden">Refresh</span>
          </button>

          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={() => handleOpenAddSize("Clothes & Apparel")}
          >
            <FiPlus size={14} /> Add Size / Spec
          </button>

          <button
            type="button"
            className="h-[36px] px-4 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e25510] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleOpenAddColor}
          >
            <FiPlus size={15} /> Add Color Swatch
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <VariantsKpis
        colors={colorVariants}
        sizes={sizeVariants}
        products={products}
        kpis={variantKpis}
        loading={loading}
      />

      {/* Unified Table Card matching Products design */}
      <section className="bg-white border border-[#c2c6d5]/60 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] overflow-visible max-[768px]:w-full max-[768px]:max-w-full max-[768px]:min-w-0">
        <VariantsFilters
          tabs={[
            "All Variants",
            "Color Swatches",
            "Sizes & Specs",
            "Active",
            "Inactive",
            "Matrix Simulator",
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={tabCounts}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          group={groupFilter}
          onGroupChange={setGroupFilter}
          groupOptions={groupOptions}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          onExportFiltered={handleExportFiltered}
          onRefresh={handleRefresh}
          loading={loading || isRefreshing}
        />

        {activeTab === "Matrix Simulator" ? (
          <div className="p-4">
            <VariantMatrixGenerator
              colors={colorVariants}
              sizes={sizeVariants}
            />
          </div>
        ) : (
          <>
            <VariantsBulkActions
              filteredCount={filteredItems.length}
              selectedCount={selected.length}
              allSelected={
                filteredItems.length > 0 && selected.length === filteredItems.length
              }
              onToggleSelectAll={handleToggleSelectAll}
              onClearSelection={handleClearSelection}
              onBulkSetActive={handleBulkSetActive}
              onBulkSetInactive={handleBulkSetInactive}
              onBulkDelete={handleBulkDelete}
              onBulkExport={handleBulkExport}
            />

            <VariantsTable
              items={filteredItems}
              selected={selected}
              productCounts={productCounts}
              loading={loading}
              onToggleSelect={handleToggleSelect}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
            />
          </>
        )}
      </section>

      {/* Color Swatch Modal */}
      <AnimatePresence>
        {isColorModalOpen && (
          <AddColorModal
            key={colorModalItem?.id || "new-color"}
            color={colorModalItem}
            colorItem={colorModalItem}
            onClose={() => setIsColorModalOpen(false)}
            onSave={handleSaveColor}
          />
        )}
      </AnimatePresence>

      {/* Size Preset Modal */}
      <AnimatePresence>
        {isSizeModalOpen && (
          <AddSizeModal
            key={sizeModalItem?.id || "new-size"}
            size={sizeModalItem}
            sizeItem={sizeModalItem}
            defaultGroup={defaultSizeGroup}
            onClose={() => setIsSizeModalOpen(false)}
            onSave={handleSaveSize}
          />
        )}
      </AnimatePresence>

      {/* Variant Delete Caution Modal */}
      <AnimatePresence>
        {deleteCautionConfig && (
          <VariantDeleteCautionModal
            item={deleteCautionConfig.item}
            items={deleteCautionConfig.items}
            productsCount={
              deleteCautionConfig.item
                ? (deleteCautionConfig.item.usageCount != null
                    ? deleteCautionConfig.item.usageCount
                    : (productCounts[deleteCautionConfig.item.name?.toLowerCase()] || 0))
                : (deleteCautionConfig.items || []).reduce(
                    (sum, it) =>
                      sum +
                      (it.usageCount != null
                        ? it.usageCount
                        : (productCounts[it.name?.toLowerCase()] || 0)),
                    0
                  )
            }
            isDeleting={isDeleting}
            onClose={() => !isDeleting && setDeleteCautionConfig(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
