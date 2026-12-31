import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { FiPlus, FiRefreshCw } from "react-icons/fi";
import { useAdminProducts } from "../../../context/AdminProductContext";
import BrandsKpis from "./BrandsKpis";
import BrandsFilters from "./BrandsFilters";
import BrandsBulkActions from "./BrandsBulkActions";
import BrandsTable from "./BrandsTable";
import BrandModal from "./BrandModal";
import BrandDeleteCautionModal from "./BrandDeleteCautionModal";
import MasterToast from "../Universal/MasterToast";

export default function BrandsPageContent() {
  const {
    products = [],
    brands = [],
    brandKpis = null,
    loading = false,
    createBrand,
    updateBrand,
    deleteBrand,
    fetchBrands,
    fetchBrandKpis,
    fetchCatalogMeta,
  } = useAdminProducts();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("All Brands");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [selected, setSelected] = useState([]);
  const [modalBrand, setModalBrand] = useState(null); // null = closed, {} = new, obj = edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteCautionConfig, setDeleteCautionConfig] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((title, message, type = "success") => {
    setToast({ title, message, type });
    window.clearTimeout(window.__brandToast);
    window.__brandToast = window.setTimeout(() => setToast(null), 3500);
  }, []);

  // Initial load: GET /admin/brands and GET /admin/brands/kpis
  useEffect(() => {
    if (fetchBrands) fetchBrands().catch(() => {});
    if (fetchBrandKpis) fetchBrandKpis().catch(() => {});
  }, [fetchBrands, fetchBrandKpis]);

  // Compute products count per brand name (fallback if backend productCount is not yet present)
  const productCounts = useMemo(() => {
    const map = {};
    (products || []).forEach((p) => {
      const b = (p.brand || "").trim().toLowerCase();
      if (b) {
        map[b] = (map[b] || 0) + 1;
      }
    });
    return map;
  }, [products]);

  // Tab counts
  const tabCounts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    brands.forEach((b) => {
      if (b.status === "Active") active++;
      else inactive++;
    });
    return {
      "All Brands": brands.length,
      Active: active,
      Inactive: inactive,
    };
  }, [brands]);

  // Unique categories from brands
  const categoriesList = useMemo(() => {
    const set = new Set();
    brands.forEach((b) => {
      const cat = b.primaryCategory || b.category;
      if (cat) set.add(cat);
    });
    return ["All Categories", ...Array.from(set)];
  }, [brands]);

  // Filtered brands on the loaded list (no separate filter endpoint)
  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      // Tab filter
      if (activeTab === "Active" && b.status !== "Active") return false;
      if (activeTab === "Inactive" && b.status === "Active") return false;

      // Status filter dropdown
      if (statusFilter !== "All Status" && b.status !== statusFilter) {
        return false;
      }

      // Category filter
      if (
        categoryFilter !== "All Categories" &&
        (b.primaryCategory || b.category) !== categoryFilter
      ) {
        return false;
      }

      // Query filter (status, name, code, category, origin, editions)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (b.name || "").toLowerCase().includes(q);
        const matchCode = (b.code || "").toLowerCase().includes(q);
        const matchCategory = (b.primaryCategory || b.category || "").toLowerCase().includes(q);
        const matchOrigin = (b.countryOfOrigin || b.origin || "").toLowerCase().includes(q);
        const matchDesc = (b.description || "").toLowerCase().includes(q);
        const matchEdition =
          Array.isArray(b.editions) &&
          b.editions.some((ed) => ed.toLowerCase().includes(q));
        if (!matchName && !matchCode && !matchCategory && !matchOrigin && !matchDesc && !matchEdition) {
          return false;
        }
      }

      return true;
    });
  }, [brands, activeTab, searchQuery, statusFilter, categoryFilter]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (fetchBrands) await fetchBrands();
      if (fetchBrandKpis) await fetchBrandKpis();
      showToast("Brands Refreshed", "Loaded latest brands and KPI metrics.");
    } catch (err) {
      showToast("Refresh Failed", err?.message || "Could not refresh brands.", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleOpenAddBrand = () => {
    navigate("/brands/add");
  };

  const handleOpenEditBrand = (brand) => {
    navigate(`/brands/edit/${brand.id}`, { state: { brand } });
  };

  const handleSaveBrand = async (payload) => {
    if (modalBrand?.id) {
      try {
        const res = await updateBrand(modalBrand.id, payload);
        showToast("Brand Updated", `"${res?.name || payload.name}" updated successfully.`);
        setIsModalOpen(false);
      } catch (err) {
        showToast("Update Failed", err?.message || "Could not update brand.", "error");
        throw err;
      }
    } else {
      try {
        const res = await createBrand(payload);
        showToast("Brand Created", `"${res?.name || payload.name}" added to brand library.`);
        setIsModalOpen(false);
      } catch (err) {
        showToast("Create Failed", err?.message || "Could not create brand.", "error");
        throw err;
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteCautionConfig) return;
    setIsDeleting(true);
    const targetBrands = deleteCautionConfig.brands || [deleteCautionConfig.brand];
    try {
      await Promise.all(
        targetBrands.map((b) => deleteBrand(b.id, b.name))
      );
      const deletedIds = new Set(targetBrands.map((b) => b.id));
      setSelected((prev) => prev.filter((id) => !deletedIds.has(id)));
      showToast(
        "Brand(s) Deleted",
        `${targetBrands.length} brand${targetBrands.length > 1 ? "s" : ""} removed successfully.`
      );
      setDeleteCautionConfig(null);
    } catch (err) {
      showToast("Delete Failed", err?.message || "Could not delete brands.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All Status");
    setCategoryFilter("All Categories");
  };

  // Selection handlers
  const handleToggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = (checked) => {
    setSelected(checked ? filteredBrands.map((b) => b.id) : []);
  };

  const handleClearSelection = () => {
    if (selected.length === 0) {
      showToast("No selection", "No brands are currently selected.", "error");
      return;
    }
    setSelected([]);
  };

  // Bulk actions: PUT each selected brand with its full data and the new status
  const handleBulkSetActive = async () => {
    if (selected.length === 0) return;
    try {
      await Promise.all(
        selected.map((id) => {
          const target = brands.find((b) => b.id === id);
          return updateBrand(id, { ...(target || {}), status: "Active" });
        })
      );
      showToast("Brands Activated", `${selected.length} brand(s) marked Active.`);
      setSelected([]);
    } catch (err) {
      showToast("Bulk Error", err?.message || "Failed to activate some brands.", "error");
    }
  };

  const handleBulkSetInactive = async () => {
    if (selected.length === 0) return;
    try {
      await Promise.all(
        selected.map((id) => {
          const target = brands.find((b) => b.id === id);
          return updateBrand(id, { ...(target || {}), status: "Inactive" });
        })
      );
      showToast("Brands Inactivated", `${selected.length} brand(s) marked Inactive.`);
      setSelected([]);
    } catch (err) {
      showToast("Bulk Error", err?.message || "Failed to update brand status.", "error");
    }
  };

  const handleBulkDelete = () => {
    if (selected.length === 0) return;
    const targetBrands = brands.filter((b) => selected.includes(b.id));
    if (targetBrands.length === 0) return;
    setDeleteCautionConfig({ brands: targetBrands });
  };

  // CSV Export
  const exportCsv = (items, filenamePrefix = "brands") => {
    if (items.length === 0) {
      showToast("Export Notice", "No brands available to export.", "error");
      return;
    }
    const headers = [
      "ID",
      "Brand Name",
      "Code",
      "Primary Category",
      "Country of Origin",
      "Status",
      "Badge Color",
      "Series / Editions",
      "Series Count",
      "Product Count",
      "Description",
    ];
    const rows = items.map((b) => [
      b.id,
      `"${(b.name || "").replace(/"/g, '""')}"`,
      b.code || "",
      `"${(b.primaryCategory || b.category || "").replace(/"/g, '""')}"`,
      `"${(b.countryOfOrigin || b.origin || "").replace(/"/g, '""')}"`,
      b.status || "Active",
      b.badgeColor || b.color || "#0056c3",
      `"${(Array.isArray(b.editions) ? b.editions.join("; ") : "").replace(/"/g, '""')}"`,
      b.seriesCount != null ? b.seriesCount : (Array.isArray(b.editions) ? b.editions.length : 0),
      b.productCount != null ? b.productCount : (productCounts[(b.name || "").toLowerCase()] || 0),
      `"${(b.description || "").replace(/"/g, '""')}"`,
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
    showToast("Export Complete", `Exported ${items.length} brand(s) to CSV.`);
  };

  const handleExportFiltered = () => {
    exportCsv(filteredBrands, "brands_filtered");
  };

  const handleBulkExport = () => {
    const selectedItems = filteredBrands.filter((b) => selected.includes(b.id));
    exportCsv(selectedItems, "brands_selected");
  };

  return (
    <div className="w-full p-6 max-[768px]:p-3 font-['Manrope',system-ui,sans-serif]">
      {/* Toast Notification */}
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
              Brands Management
            </h1>
            <span className="text-xs font-bold text-[#0056c3] bg-[#eff6ff] px-2.5 py-0.5 rounded-full border border-[#bfdbfe]">
              {brands.length} Brands
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 m-0">
            Configure brand identities, editions, series, and link them to catalog products.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleRefresh}
            title="Refresh Brands"
          >
            <FiRefreshCw size={13} className={loading || isRefreshing ? "animate-spin" : ""} />
            <span className="max-[640px]:hidden">Refresh</span>
          </button>
          <button
            type="button"
            className="h-[36px] px-4 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e25510] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleOpenAddBrand}
          >
            <FiPlus size={15} /> Add Brand
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <BrandsKpis brands={brands} products={products} kpis={brandKpis} loading={loading} />

      {/* Unified Table Card matching Products design */}
      <section className="bg-white border border-[#c2c6d5]/60 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] overflow-visible max-[768px]:w-full max-[768px]:max-w-full max-[768px]:min-w-0">
        <BrandsFilters
          tabs={["All Brands", "Active", "Inactive"]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={tabCounts}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          category={categoryFilter}
          onCategoryChange={setCategoryFilter}
          categoryOptions={categoriesList}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          onExportFiltered={handleExportFiltered}
          onRefresh={handleRefresh}
          loading={loading || isRefreshing}
        />

        <BrandsBulkActions
          filteredCount={filteredBrands.length}
          selectedCount={selected.length}
          allSelected={
            filteredBrands.length > 0 && selected.length === filteredBrands.length
          }
          onToggleSelectAll={handleToggleSelectAll}
          onClearSelection={handleClearSelection}
          onBulkSetActive={handleBulkSetActive}
          onBulkSetInactive={handleBulkSetInactive}
          onBulkDelete={handleBulkDelete}
          onBulkExport={handleBulkExport}
        />

        <BrandsTable
          brands={filteredBrands}
          selected={selected}
          productCounts={productCounts}
          loading={loading}
          onToggleSelect={handleToggleSelect}
          onEditBrand={handleOpenEditBrand}
          onDeleteBrand={(b) => setDeleteCautionConfig({ brand: b })}
        />
      </section>

      {/* Add / Edit Brand Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <BrandModal
            key={modalBrand?.id || "new-brand-modal"}
            brand={modalBrand}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveBrand}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Modal */}
      <AnimatePresence>
        {deleteCautionConfig && (
          <BrandDeleteCautionModal
            brand={deleteCautionConfig.brand}
            brands={deleteCautionConfig.brands}
            productsCount={
              deleteCautionConfig.brand
                ? (deleteCautionConfig.brand.productCount != null
                    ? deleteCautionConfig.brand.productCount
                    : (productCounts[deleteCautionConfig.brand.name?.toLowerCase()] || 0))
                : (deleteCautionConfig.brands || []).reduce(
                    (sum, b) =>
                      sum +
                      (b.productCount != null
                        ? b.productCount
                        : (productCounts[b.name?.toLowerCase()] || 0)),
                    0
                  )
            }
            onClose={() => !isDeleting && setDeleteCautionConfig(null)}
            onConfirm={handleConfirmDelete}
            isDeleting={isDeleting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
