import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiUpload,
  FiRefreshCw,
  FiAlertCircle,
  FiUsers,
  FiCheckCircle,
  FiAlertTriangle,
  FiBox,
  FiTruck,
  FiPackage,
  FiFileText,
  FiDollarSign,
  FiPlus,
} from "react-icons/fi";

import InventoryKpis from "./InventoryKpis";
import InventoryFilters from "./InventoryFilters";
import InventoryBulkActions from "./InventoryBulkActions";
import InventoryTable from "./InventoryTable";
import InventoryBottomCards from "./InventoryBottomCards";
import InventoryAdjustModal from "./InventoryAdjustModal";
import InventoryProductModal from "./InventoryProductModal";
import InventoryPOModal from "./InventoryPOModal";
import InventoryLowStockModal from "./InventoryLowStockModal";
import InventoryDrawer from "./InventoryDrawer";
import InventoryToast from "./InventoryToast";
import InventoryAdminSkeleton, { InventoryContentSkeleton } from "../skeletons/InventoryAdminSkeleton";
import AddCategoryModal from "../Products/AddCategoryModal";
import VendorsTab from "./Vendors/VendorsTab";
import PurchaseOrdersTab from "./PurchaseOrders/PurchaseOrdersTab";
import BillsTab from "./Bills/BillsTab";

import { useAdminInventory } from "../../../context/AdminInventoryContext";
import { inventoryTabs, formatKpiTrend } from "./InventoryShared";
import { adminProductService } from "../../../services/Admin/adminProductService";

export default function InventoryPageContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    inventory: data,
    kpis,
    loading,
    error,
    movements,
    loadingMovements,
    toast,
    showToast,
    adjustStock,
    bulkArchive,
    archiveProduct,
    updateReorderSettings,
    createPurchaseOrder,
    fetchStockMovements,
    fetchInventoryAndKpis,
    activeMainTab,
    setActiveMainTab,
    vendors,
    purchaseOrders,
    bills,
  } = useAdminInventory();

  const [tab, setTab] = useState("All Products");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All Categories");
  const [wh, setWh] = useState("All Warehouses");
  const [supplier, setSupplier] = useState("All Suppliers");
  const [status, setStatus] = useState("All Stock Status");

  useEffect(() => {
    if (location.state?.mainTab && setActiveMainTab) {
      setActiveMainTab(location.state.mainTab);
    }
    if (location.state?.status) {
      setStatus(location.state.status);
    }
    if (location.state?.tab) {
      setTab(location.state.tab);
    }
  }, [location.state, setActiveMainTab]);

  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [adjust, setAdjust] = useState(null);
  const [add, setAdd] = useState(false);
  const [po, setPO] = useState(null);
  const [lowStockModalOpen, setLowStockModalOpen] = useState(false);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [extraCategories, setExtraCategories] = useState([]);

  // Keep drawer item synchronized when data updates
  useEffect(() => {
    if (drawer) {
      const fresh = data.find((x) => x.id === drawer.id);
      if (fresh) setDrawer(fresh);
    }
  }, [data, drawer]);

  // Open drawer and load stock movements via API
  const handleOpenDrawer = (item) => {
    if (drawer?.id === item.id) {
      setDrawer(null);
    } else {
      setDrawer(item);
      fetchStockMovements(item.id);
    }
  };

  // Dynamically extract unique categories, warehouses, and suppliers from loaded data
  const dynamicCategories = useMemo(() => {
    const set = new Set(data.map((x) => x.category).filter(Boolean));
    extraCategories.forEach((c) => set.add(c));
    return ["All Categories", ...Array.from(set)];
  }, [data, extraCategories]);

  // Save Category with Showcase & Image from Inventory Page
  const handleSaveCategoryFromInventory = async (payload) => {
    try {
      const categoryStatus = payload.status || "Active";
      const catName = payload.categoryName.trim();

      // 1. Backend API call
      let created = null;
      try {
        created = await adminProductService.createCategory({
          name: catName,
          description: payload.description || "",
          imageUrl: payload.imageUrl || "",
          linkUrl: `/products?category=${encodeURIComponent(catName)}`,
          active: categoryStatus !== "Archived",
          sortOrder: payload.sortOrder || 1,
        });
      } catch (apiErr) {
        console.warn("Backend createCategory call returned:", apiErr);
      }

      // 2. Register Showcase banner in localStorage
      if (payload.addToShowcase !== false) {
        try {
          const stored = localStorage.getItem("amihive_shop_by_category_options");
          let current = [];
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) current = parsed;
          }
          const existsIndex = current.findIndex(
            (c) => (c.name || "").toLowerCase().trim() === catName.toLowerCase().trim()
          );
          const showcaseStatus = payload.showcaseStatus || "Published";
          const showcaseBanner = {
            id: created?.id || `cat-${Date.now()}`,
            name: catName,
            description: payload.showcaseDescription || payload.description || "",
            imageUrl: payload.imageUrl || "",
            linkUrl: `/products?category=${encodeURIComponent(catName)}`,
            status: showcaseStatus,
            active: showcaseStatus === "Published",
            productCount: 0,
            countBadge: "0 Pieces",
            sortOrder:
              payload.sortOrder ||
              (existsIndex >= 0 ? current[existsIndex].sortOrder : current.length + 1),
          };
          if (existsIndex < 0) {
            current.push(showcaseBanner);
          } else {
            current[existsIndex] = { ...current[existsIndex], ...showcaseBanner };
          }
          localStorage.setItem("amihive_shop_by_category_options", JSON.stringify(current));
          window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
        } catch (e) {
          console.warn("Could not sync showcase banner:", e);
        }
      }

      setExtraCategories((prev) => (prev.includes(catName) ? prev : [...prev, catName]));
      showToast(
        `Category "${catName}" ${payload.addToShowcase ? "and Showcase card" : ""} added successfully!`
      );
    } catch (err) {
      showToast(err?.message || "Failed to create category.", "error");
    }
  };

  const dynamicWarehouses = useMemo(() => {
    const set = new Set(data.map((x) => x.warehouse).filter(Boolean));
    return ["All Warehouses", ...Array.from(set)];
  }, [data]);

  const dynamicSuppliers = useMemo(() => {
    const set = new Set(data.map((x) => x.supplier).filter(Boolean));
    return ["All Suppliers", ...Array.from(set)];
  }, [data]);

  // Build 6 KPI cards. Values AND trends come from the backend API only.
  // When a trend is not available it is "" (no trend line, no caption).
  const formattedKpis = useMemo(() => {
    const hasUnarchived = data.some((x) => !x.archived);
    const activePool = hasUnarchived ? data.filter((x) => !x.archived) : data;
    const total = kpis?.totalSkus || data.length;
    const inStock = kpis?.inStock || activePool.filter((x) => String(x.status).toLowerCase().includes("in stock")).length;
    const lowStock = kpis?.lowStock || activePool.filter((x) => String(x.status).toLowerCase().includes("low stock")).length;
    const outOfStock = kpis?.outOfStock || activePool.filter((x) => String(x.status).toLowerCase().includes("out of stock") || x.available <= 0).length;
    const incoming = kpis?.incomingStock || data.filter((x) => (x.incoming || 0) > 0).reduce((acc, x) => acc + (Number(x.incoming) || 0), 0);
    const value = kpis?.inventoryValue || data.reduce((acc, x) => acc + (Number(x.available || 0) * Number(x.price || 0)), 0);

    const caption = kpis?.comparisonLabel || "";

    const row = (label, display, trend, color, Icon) => {
      const text = formatKpiTrend(trend);
      return [label, display, text, text ? caption : "", color, Icon];
    };

    return [
      row("Total SKUs", Number(total || 0).toLocaleString("en-IN"), kpis?.totalSkusTrend, "blue", FiUsers),
      row("In Stock", Number(inStock || 0).toLocaleString("en-IN"), kpis?.inStockTrend, "green", FiCheckCircle),
      row("Low Stock", Number(lowStock || 0).toLocaleString("en-IN"), kpis?.lowStockTrend, "orange", FiAlertTriangle),
      row("Out of Stock", Number(outOfStock || 0).toLocaleString("en-IN"), kpis?.outOfStockTrend, "red", FiBox),
      row("Incoming Stock", Number(incoming || 0).toLocaleString("en-IN"), kpis?.incomingStockTrend, "blue", FiTruck),
      row("Inventory Value", `₹${Number(value || 0).toLocaleString("en-IN")}`, kpis?.inventoryValueTrend, "blue", FiPackage),
    ];
  }, [kpis, data]);

  // Handle clicking on KPI card to quickly switch tab filter
  const handleKpiClick = (kpiLabel) => {
    if (kpiLabel === "Total SKUs") setTab("All Products");
    else if (kpiLabel === "In Stock") setTab("In Stock");
    else if (kpiLabel === "Low Stock") setTab("Low Stock");
    else if (kpiLabel === "Out of Stock") setTab("Out of Stock");
    else if (kpiLabel === "Incoming Stock") setTab("Incoming");
  };

  // Filtered rows in memory (All Products hides archived if active items exist, or shows all)
  const filtered = useMemo(
    () =>
      data.filter((x) => {
        const q = search.trim().toLowerCase();
        const tabLower = String(tab).toLowerCase();
        const itemStatusLower = String(x.status || "").toLowerCase();
        const hasUnarchived = data.some((item) => !item.archived);

        const tabok =
          tab === "All Products"
            ? (hasUnarchived ? !x.archived : true)
            : tab === "Incoming"
            ? (x.incoming || 0) > 0
            : tab === "Archived"
            ? Boolean(x.archived)
            : itemStatusLower === tabLower;

        const matchesStatus =
          status === "All Stock Status" ||
          itemStatusLower === String(status).toLowerCase();

        return (
          tabok &&
          (!q ||
            [x.product, x.sku, x.category, x.supplier].some((v) =>
              String(v || "").toLowerCase().includes(q)
            )) &&
          (cat === "All Categories" || x.category === cat) &&
          (wh === "All Warehouses" || x.warehouse === wh) &&
          (supplier === "All Suppliers" || x.supplier === supplier) &&
          matchesStatus
        );
      }),
    [data, tab, search, cat, wh, supplier, status]
  );

  // Tab badge counts (All Products = total products; others from kpis & loaded rows)
  const counts = {
    "All Products": data.length,
    "In Stock": data.filter((x) => String(x.status).toLowerCase().includes("in stock") && !x.archived).length,
    "Low Stock": data.filter((x) => String(x.status).toLowerCase().includes("low stock") && !x.archived).length,
    "Out of Stock": data.filter((x) => (String(x.status).toLowerCase().includes("out of stock") || x.available <= 0) && !x.archived).length,
    Incoming: data.filter((x) => (x.incoming || 0) > 0).length,
    Archived: data.filter((x) => x.archived).length,
  };

  // Adjust stock action (supports both single item and bulk items)
  const handleAdjustSave = ({ id, ids, quantityChange, reason, notes }) => {
    const targetIds = ids && ids.length > 0 ? ids : [id];
    Promise.all(
      targetIds.map((targetId) =>
        adjustStock({ id: targetId, quantityChange, reason, notes }).catch((err) => {
          console.warn(`Stock adjustment failed for ${targetId}:`, err?.message);
        })
      )
    )
      .then(() => {
        showToast(
          targetIds.length > 1
            ? `Stock adjusted for ${targetIds.length} products.`
            : "Stock adjusted successfully."
        );
      })
      .finally(() => {
        setAdjust(null);
        setSelected([]);
      });
  };

  const handleOpenAdjustStock = () => {
    if (selected.length === 0) {
      showToast("Please select products first.");
      return;
    }
    if (selected.length === 1) {
      const found = data.find((x) => x.id === selected[0]);
      if (found) setAdjust(found);
    } else {
      const selectedItems = data.filter((x) => selected.includes(x.id));
      setAdjust(selectedItems);
    }
  };

  // Bulk archive using .then(), .catch(), .finally()
  const handleBulkArchive = () => {
    if (selected.length === 0) {
      showToast("Please select products first.");
      return;
    }
    bulkArchive(selected)
      .then(() => {
        showToast(`${selected.length} product(s) marked as archived.`);
      })
      .catch((err) => {
        console.warn("Bulk archive failed:", err?.message);
      })
      .finally(() => {
        setSelected([]);
      });
  };

  // Bulk unarchive / Mark In Stock
  const handleBulkUnarchive = () => {
    if (selected.length === 0) {
      showToast("Please select products first.");
      return;
    }
    Promise.all(
      selected.map((id) =>
        adminInventoryService
          .adjustStock(id, { quantityChange: 1, reason: "Restocked / Active" })
          .catch(() => null)
      )
    )
      .then(() => {
        setInventory((prev) =>
          prev.map((item) =>
            selected.includes(item.id)
              ? { ...item, archived: false, status: "In Stock" }
              : item
          )
        );
        showToast(`${selected.length} product(s) marked as In Stock.`);
      })
      .finally(() => {
        setSelected([]);
      });
  };

  // Single archive using .then(), .catch(), .finally()
  const handleArchiveSingle = (id) => {
    archiveProduct(id)
      .then(() => {
        if (drawer?.id === id) setDrawer(null);
      })
      .catch((err) => {
        console.warn("Single archive failed:", err?.message);
      })
      .finally(() => {
        // Complete single archive
      });
  };

  // Save reorder settings using .then(), .catch(), .finally()
  const handleSaveReorder = (id, reorderLevel) => {
    updateReorderSettings(id, { reorderLevel })
      .then(() => {})
      .catch((err) => {
        console.warn("Save reorder failed:", err?.message);
      })
      .finally(() => {
        // Complete save reorder
      });
  };

  // Create Purchase Order using .then(), .catch(), .finally()
  const handlePOCreate = ({ id, quantity, expectedArrival }) => {
    createPurchaseOrder(id, { quantity, expectedArrival })
      .then(() => {})
      .catch((err) => {
        console.warn("Create PO failed:", err?.message);
      })
      .finally(() => {
        setPO(null);
      });
  };

  // CSV Export (Full filtered list or selected view only)
  const exportCsv = (onlySelected = false) => {
    if (onlySelected && selected.length === 0) {
      showToast("Please select products first to export.");
      return;
    }
    const exportItems = onlySelected
      ? data.filter((x) => selected.includes(x.id))
      : filtered;

    if (exportItems.length === 0) {
      showToast("No products available to export.");
      return;
    }

    const rows = [
      [
        "Product",
        "SKU",
        "Category",
        "Available",
        "Reserved",
        "Incoming",
        "Reorder Level",
        "Supplier",
        "Warehouse",
        "Status",
        "Last Updated",
      ],
      ...exportItems.map((x) => [
        x.product,
        x.sku,
        x.category,
        x.available,
        x.reserved,
        x.incoming,
        x.reorder,
        x.supplier,
        x.warehouse,
        x.status,
        x.updated,
      ]),
    ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory_${onlySelected ? "selected" : "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportItems.length} product(s) successfully.`);
  };

  return (
    <div className="w-full min-h-screen bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      <div className="p-[24px_28px_36px] max-[1049px]:p-5 max-[768px]:p-[14px_10px_24px] max-[768px]:max-w-[100vw] max-[768px]:overflow-x-clip">
        {/* Error Notification Banner if API failed */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-[#ffe2df] border border-[#f3b3ad] text-[#b12626] flex items-center justify-between gap-3 text-xs font-bold">
            <div className="flex items-center gap-2">
              <FiAlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg bg-white text-[#b12626] border border-[#f3b3ad] cursor-pointer hover:bg-[#fff0ed] transition-colors"
              onClick={fetchInventoryAndKpis}
            >
              Retry
            </button>
          </div>
        )}

        <section className="flex justify-between items-center gap-4 mb-5 flex-wrap relative z-40 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-2.5 max-[768px]:mb-3.5">
          <div>
            <h1 className="m-0 text-[26px] leading-[1.2] tracking-[-0.02em] font-extrabold text-[#11131b] whitespace-nowrap max-[768px]:text-[22px]">
              Inventory Management
            </h1>
            <p className="m-0 mt-1 text-[12.5px] text-[#424753] font-medium whitespace-nowrap max-[768px]:text-[12px] max-[768px]:mt-0.5">
              {activeMainTab === "vendors"
                ? "Manage verified vendors, contact information, GSTIN, and payment terms."
                : activeMainTab === "purchase_orders"
                ? "Draft purchase orders, send POs by email to vendors, and receive delivery batches."
                : activeMainTab === "bills"
                ? "View auto-generated procurement bills, payment due dates, and settlement status."
                : "Monitor stock levels, manage inventory across warehouses, and prevent stockouts."}
            </p>
          </div>
          {(!activeMainTab || activeMainTab === "products") && (
            <div className="flex gap-[7px] flex-nowrap items-center relative z-40 max-[768px]:grid max-[768px]:grid-cols-2 max-[768px]:gap-2 max-[768px]:w-full">
              <button
                type="button"
                className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-[768px]:w-full transition-colors"
                onClick={() => exportCsv(false)}
                title="Export inventory CSV"
              >
                <FiUpload /> Export
              </button>
              <button
                type="button"
                className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-[768px]:w-full transition-colors"
                onClick={handleOpenAdjustStock}
                title="Adjust stock for selected products"
              >
                <FiRefreshCw /> Adjust Stock
              </button>
              <button
                type="button"
                className="h-[38px] rounded-[9px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#fd661d] bg-[#fd661d] text-white hover:bg-[#e25510] shadow-[0_2px_6px_rgba(253,102,29,0.25)] transition-colors whitespace-nowrap shrink-0 max-[768px]:w-full"
                onClick={() => navigate("/inventory/add")}
                title="Add new inventory product"
              >
                <FiPlus size={16} /> Add Product
              </button>
            </div>
          )}
        </section>

        {/* Primary Sub-Navigation Bar */}
        <div className="flex items-center gap-2 p-1.5 bg-white border border-[#c2c6d5]/60 rounded-xl mb-5 shadow-[0_2px_8px_rgba(25,27,35,0.03)] w-fit max-[768px]:w-full overflow-x-auto [scrollbar-width:none]">
          {[
            { id: "products", label: "Products & Stock", icon: FiBox, count: data.length },
            { id: "vendors", label: "Vendors", icon: FiTruck, count: vendors.length },
            { id: "purchase_orders", label: "Purchase Orders", icon: FiFileText, count: purchaseOrders.length },
            { id: "bills", label: "Bills & Invoices", icon: FiDollarSign, count: bills.length },
          ].map((t) => {
            const isActive = (activeMainTab || "products") === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveMainTab && setActiveMainTab(t.id)}
                className={`h-9 px-4 rounded-lg text-xs font-extrabold cursor-pointer transition-all duration-150 inline-flex items-center gap-2 whitespace-nowrap select-none border-0 ${
                  isActive
                    ? "bg-[#0056c3] text-white shadow-sm"
                    : "bg-transparent text-[#424753] hover:text-[#0056c3] hover:bg-[#f3f3fe]"
                }`}
              >
                <Icon size={15} />
                <span>{t.label}</span>
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center leading-none transition-colors ${
                    isActive ? "bg-white text-[#0056c3] shadow-xs" : "bg-[#ededf8] text-[#424753]"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {(!activeMainTab || activeMainTab === "products") && (
          <>
            <InventoryKpis
              kpis={formattedKpis}
              loading={loading}
              onSelectKpi={handleKpiClick}
            />

        <div
          className={`grid grid-cols-1 gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out ${
            drawer ? "lg:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]" : ""
          }`}
        >
          <section className="bg-white border border-[#c2c6d5] rounded-[10px] shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
            <InventoryFilters
              tabs={inventoryTabs}
              activeTab={tab}
              onTabChange={setTab}
              counts={counts}
              search={search}
              onSearchChange={setSearch}
              cat={cat}
              onCatChange={setCat}
              categories={dynamicCategories}
              wh={wh}
              onWhChange={setWh}
              warehouses={dynamicWarehouses}
              supplier={supplier}
              onSupplierChange={setSupplier}
              suppliers={dynamicSuppliers}
              status={status}
              onStatusChange={setStatus}
              onOpenMoreFilters={() => showToast("Additional filters ready.")}
            />

            <InventoryBulkActions
              filteredCount={filtered.length}
              selectedCount={selected.length}
              allSelected={
                filtered.length > 0 && selected.length === filtered.length
              }
              onToggleSelectAll={(checked) =>
                setSelected(checked ? filtered.map((x) => x.id) : [])
              }
              onClearSelection={() =>
                selected.length > 0
                  ? setSelected([])
                  : showToast("No products are currently selected.")
              }
              onAdjustStock={handleOpenAdjustStock}
              onBulkArchive={handleBulkArchive}
              onBulkUnarchive={handleBulkUnarchive}
              onExportSelected={() => exportCsv(true)}
            />

            <div className="mt-3.5">
              <InventoryTable
                inventory={filtered}
                loading={loading}
                selected={selected}
                allSelected={
                  filtered.length > 0 && selected.length === filtered.length
                }
                onToggleSelectAll={(checked) =>
                  setSelected(checked ? filtered.map((x) => x.id) : [])
                }
                activeItemId={drawer?.id}
                onToggle={(id) =>
                  setSelected((s) =>
                    s.includes(id) ? s.filter((v) => v !== id) : [...s, id]
                  )
                }
                onViewDetails={handleOpenDrawer}
                onAdjustStock={(item) => setAdjust(item)}
                totalCount={filtered.length}
              />
            </div>
          </section>

          <AnimatePresence>
            {drawer && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <InventoryDrawer
                  item={drawer}
                  movements={movements}
                  loadingMovements={loadingMovements}
                  onClose={() => setDrawer(null)}
                  onSaveReorder={handleSaveReorder}
                  onArchive={handleArchiveSingle}
                  onAdjust={(item) => {
                    setAdjust(item);
                    setDrawer(null);
                  }}
                  onPO={(item) => {
                    setPO(item);
                    setDrawer(null);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <InventoryBottomCards
          data={data}
          kpis={kpis}
          onOpenDistributionReport={() =>
            showToast("Inventory Distribution report opened.")
          }
          onOpenLowStockModal={() => setLowStockModalOpen(true)}
          onSelectDrawerItem={handleOpenDrawer}
          onSelectPOItem={(item) => setPO(item)}
          onOpenRestockReport={() =>
            showToast("Restock recommendations report opened.")
          }
        />
        </>
      )}

      {activeMainTab === "vendors" && <VendorsTab />}
      {activeMainTab === "purchase_orders" && <PurchaseOrdersTab />}
      {activeMainTab === "bills" && <BillsTab />}
      </div>

      <AnimatePresence>
        {adjust && (
          <InventoryAdjustModal
            item={adjust}
            onClose={() => setAdjust(null)}
            onSave={handleAdjustSave}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {add && (
          <InventoryProductModal
            categories={dynamicCategories}
            warehouses={dynamicWarehouses}
            onClose={() => setAdd(false)}
            onCreate={() => {
              setAdd(false);
              showToast("Product added successfully.");
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {po && (
          <InventoryPOModal
            item={po}
            onClose={() => setPO(null)}
            onCreate={handlePOCreate}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lowStockModalOpen && (
          <InventoryLowStockModal
            items={data.filter((x) => x.status === "Low Stock" && !x.archived)}
            onClose={() => setLowStockModalOpen(false)}
            onAdjustStock={(item) => {
              setLowStockModalOpen(false);
              setAdjust(item);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {addCategoryOpen && (
          <AddCategoryModal
            onClose={() => setAddCategoryOpen(false)}
            onSave={handleSaveCategoryFromInventory}
          />
        )}
      </AnimatePresence>

      <InventoryToast toast={toast} />
    </div>
  );
}