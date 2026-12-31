import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiBox,
  FiCheck,
  FiChevronDown,
  FiDownload,
  FiFileText,
  FiFilter,
  FiLayers,
  FiPlus,
  FiRefreshCw,
  FiUpload,
} from "react-icons/fi";

import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";

import ProductsKpis from "./ProductsKpis";
import ProductsFilters from "./ProductsFilters";
import ProductsBulkActions from "./ProductsBulkActions";
import ProductsTable from "./ProductsTable";
import ProductsBottomCards from "./ProductsBottomCards";
import ProductModal from "./ProductModal";
import TopCategoriesModal from "./TopCategoriesModal";
import LowStockModal from "./LowStockModal";
import RecentUpdatesModal from "./RecentUpdatesModal";
import ImportModal from "./ImportModal";
import ArchiveCautionModal from "./ArchiveCautionModal";
import ProductDeleteCautionModal from "./ProductDeleteCautionModal";
import ProductsToast from "./ProductsToast";
import { useAdminProducts } from "../../../context/AdminProductContext";

import {
  buildCategoryTaxonomy,
  buildCatalogPathTaxonomy,
  initialCategoryOptions,
  PRODUCT_TABS,
} from "./ProductsShared";

export default function ProductsPageContent() {
  const navigate = useNavigate();
  const {
    products,
    categories: contextCategories,
    subcategories: contextSubcategories,
    loading,
    updating,
    error,
    toast: contextToast,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    archiveProduct,
    unarchiveProduct,
    createCategory,
    bulkImportProducts,
  } = useAdminProducts();

  const [activeTab, setActiveTab] = useState("All Products");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [inventoryStatus, setInventoryStatus] = useState("All Inventory Status");
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [lowStockModalOpen, setLowStockModalOpen] = useState(false);
  const [updatesModalOpen, setUpdatesModalOpen] = useState(false);
  const [categoryTaxonomyState, setCategoryTaxonomyState] = useState(() =>
    buildCategoryTaxonomy(contextCategories, contextSubcategories)
  );
  const [catalogPathTaxonomyState, setCatalogPathTaxonomyState] = useState(() =>
    buildCatalogPathTaxonomy(contextCategories, contextSubcategories)
  );
  const [categoryOptionsState, setCategoryOptionsState] = useState(() => {
    const catNames = (contextCategories || []).map((c) => c.name).filter(Boolean);
    return ["All Categories", ...catNames];
  });
  const [archiveCautionConfig, setArchiveCautionConfig] = useState(null);
  const [deleteCautionConfig, setDeleteCautionConfig] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  // Synchronize backend categories from context into dropdown options & taxonomy
  useEffect(() => {
    const catNames = (contextCategories || []).map((c) => c.name).filter(Boolean);
    setCategoryOptionsState(["All Categories", ...catNames]);
    setCategoryTaxonomyState(buildCategoryTaxonomy(contextCategories, contextSubcategories));
    setCatalogPathTaxonomyState(buildCatalogPathTaxonomy(contextCategories, contextSubcategories));
  }, [contextCategories, contextSubcategories]);

  const notify = (title, message) => {
    setToast({ title, message });
    window.clearTimeout(window.__prodToast);
    window.__prodToast = window.setTimeout(() => setToast(null), 3000);
  };

  const downloadSampleTemplate = () => {
    const headers = [
      "Product Name",
      "SKU",
      "Category",
      "Price",
      "Available Stock",
      "Status",
      "Description",
    ];
    const rows = [
      ["Sample Product", "SKU-001", "Apparel", "999", "50", "Published", "Sample description"],
    ];
    const csvContent = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Template Downloaded", "Sample CSV product import template saved.");
    setImportDropdownOpen(false);
  };

  const exportInventoryReport = () => {
    const headers = [
      "Product Name",
      "SKU",
      "Category",
      "Unit Price",
      "Available Stock",
      "Stock Status",
      "Estimated Stock Value",
    ];
    const rows = products.map((p) => {
      const priceNum = Number(String(p.price).replace(/[^0-9.]/g, "")) || 0;
      const stockNum = Number(String(p.available).replace(/[^0-9]/g, "")) || 0;
      const valuation = priceNum * stockNum;
      const stockState = stockNum === 0 ? "Out of Stock" : stockNum <= 10 ? "Low Stock" : "In Stock";
      return [p.name, p.sku, p.category, `₹${priceNum}`, stockNum, stockState, `₹${valuation.toLocaleString("en-IN")}`];
    });
    const csvContent = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory_valuation_report.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Report Exported", `Inventory report for ${products.length} products downloaded.`);
    setExportDropdownOpen(false);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = query.toLowerCase().trim();
      const tabOk = activeTab === "All Products" || p.status === activeTab;
      const qOk = !q || [p.name, p.sku, p.category, p.variant].some((v) => v.toLowerCase().includes(q));
      const catOk = category === "All Categories" || p.category === category;
      const invOk =
        inventoryStatus === "All Inventory Status" ||
        (inventoryStatus === "In Stock" && p.available > 10) ||
        (inventoryStatus === "Low Stock" && p.available > 0 && p.available <= 10) ||
        (inventoryStatus === "Out of Stock" && p.available === 0);
      return tabOk && qOk && catOk && invOk;
    });
  }, [products, activeTab, query, category, inventoryStatus]);

  const toggleSelect = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const saveProduct = (p) => {
    const isEdit = p.id && products.some((x) => String(x.id) === String(p.id));
    if (isEdit) {
      updateProduct(p.id, p)
        .then(() => {
          setAddOpen(false);
          setEditProduct(null);
          setDrawer(null);
          notify("Product Saved", `${p.name} updated successfully.`);
        })
        .catch((err) => {
          notify("Update Failed", err?.message || "Could not update product.");
        })
        .finally(() => {});
    } else {
      createProduct(p)
        .then(() => {
          setAddOpen(false);
          setEditProduct(null);
          setDrawer(null);
          notify("Product Created", `${p.name} created successfully.`);
        })
        .catch((err) => {
          notify("Creation Failed", err?.message || "Could not create product.");
        })
        .finally(() => {});
    }
  };

  const archive = (id) => {
    archiveProduct(id)
      .then(() => {
        setDrawer(null);
        notify("Product Archived", "Item marked as archived.");
      })
      .catch((err) => {
        notify("Archive Failed", err?.message || "Could not archive product.");
      })
      .finally(() => {});
  };

  const handleToggleArchive = (product) => {
    const isArchived =
      product.status?.toLowerCase() === "archived" || Boolean(product.archived);

    setArchiveCautionConfig({
      isBulk: false,
      product,
      isArchived,
    });
  };

  const handleBulkArchive = () => {
    if (selected.length === 0) return;
    setArchiveCautionConfig({
      isBulk: true,
      products: selected,
      isArchived: false,
    });
  };

  const handleBulkUnarchive = () => {
    if (selected.length === 0) return;
    setArchiveCautionConfig({
      isBulk: true,
      products: selected,
      isArchived: true,
    });
  };

  const handleConfirmArchiveCaution = () => {
    if (!archiveCautionConfig) return;

    const { isBulk, product, products: selectedIds, isArchived } =
      archiveCautionConfig;

    if (isBulk) {
      const promises = selectedIds.map((id) =>
        isArchived ? unarchiveProduct(id) : archiveProduct(id)
      );

      Promise.all(promises)
        .then(() => {
          setSelected([]);
          setArchiveCautionConfig(null);
          notify(
            isArchived ? "Status Restored" : "Status Archived",
            `${selectedIds.length} products ${
              isArchived ? "unarchived" : "archived"
            } successfully.`
          );
        })
        .catch((err) => {
          notify(
            "Bulk Action Failed",
            err?.message ||
              `Failed to ${isArchived ? "unarchive" : "archive"} selected items.`
          );
        });
    } else if (product) {
      if (isArchived) {
        unarchiveProduct(product.id)
          .then(() => {
            if (drawer?.id === product.id) {
              setDrawer(null);
            }
            setArchiveCautionConfig(null);
            notify(
              "Product Unarchived",
              `${product.name} restored from archive.`
            );
          })
          .catch((err) => {
            notify(
              "Unarchive Failed",
              err?.message || "Could not unarchive product."
            );
          });
      } else {
        archiveProduct(product.id)
          .then(() => {
            if (drawer?.id === product.id) {
              setDrawer(null);
            }
            setArchiveCautionConfig(null);
            notify("Product Archived", `${product.name} marked as archived.`);
          })
          .catch((err) => {
            notify(
              "Archive Failed",
              err?.message || "Could not archive product."
            );
          });
      }
    }
  };

  const handlePromptDelete = (product) => {
    setDeleteCautionConfig({
      isBulk: false,
      product,
    });
  };

  const handleBulkDelete = () => {
    if (selected.length === 0) return;
    setDeleteCautionConfig({
      isBulk: true,
      products: selected,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteCautionConfig) return;
    const { isBulk, product, products: selectedIds } = deleteCautionConfig;

    setIsDeleting(true);
    if (isBulk) {
      const promises = selectedIds.map((id) => deleteProduct(id));

      Promise.all(promises)
        .then(() => {
          setSelected([]);
          setDeleteCautionConfig(null);
          notify(
            "Products Deleted",
            `${selectedIds.length} products permanently deleted from catalog.`
          );
        })
        .catch((err) => {
          notify(
            "Bulk Delete Failed",
            err?.message || "Failed to delete selected items."
          );
        })
        .finally(() => {
          setIsDeleting(false);
        });
    } else if (product) {
      deleteProduct(product.id)
        .then(() => {
          if (drawer?.id === product.id) {
            setDrawer(null);
          }
          setDeleteCautionConfig(null);
          notify(
            "Product Deleted",
            `"${product.name}" has been permanently deleted.`
          );
        })
        .catch((err) => {
          notify(
            "Delete Failed",
            err?.message || "Could not delete product."
          );
        })
        .finally(() => {
          setIsDeleting(false);
        });
    }
  };

  const handleBulkPublish = () => {
    if (selected.length === 0) return;
    const promises = selected.map((id) => {
      const prod = products.find((x) => String(x.id) === String(id));
      if (prod) {
        return updateProduct(id, { ...prod, status: "Published" });
      }
      return Promise.resolve();
    });

    Promise.all(promises)
      .then(() => {
        setSelected([]);
        notify("Status Updated", `${selected.length} products published.`);
      })
      .catch((err) => {
        notify("Bulk Action Failed", err?.message || "Failed to publish selected items.");
      })
      .finally(() => {});
  };

  const exportRows = (rows) => {
    const headers = ["Product", "SKU", "Category", "Price", "Available", "Status", "Updated"];
    const body = rows.map((r) => [r.name, r.sku, r.category, r.price, r.available, r.status, r.updated]);
    const csvContent = [headers, ...body].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Export Complete", `${rows.length} product rows exported to CSV.`);
  };

  const counts = useMemo(
    () => ({
      "All Products": products.length,
      Published: products.filter((x) => x.status === "Published").length,
      Archived: products.filter((x) => x.status === "Archived").length,
    }),
    [products]
  );

  return (
    <div className="w-full min-h-screen bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      <div className="p-[24px_28px_36px] max-[1049px]:p-5 max-[768px]:p-[14px_10px_24px] max-[768px]:max-w-[100vw] max-[768px]:overflow-x-clip">
        {/* Header */}
        <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-2.5 max-md:mb-4">
          <div>
            <h1 className="m-0 text-[30px] max-md:text-[20px] tracking-[-0.02em] font-extrabold leading-[1.2] text-[#191b23]">
              Products
            </h1>
            <p className="mt-1.5 max-md:mt-1 text-[13.5px] max-md:text-xs text-[#424753] font-medium max-md:leading-normal">
              Manage your product catalog, inventory, and status in one place.
            </p>
          </div>
          <div className="flex gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
            <button
              type="button"
              className="h-[42px] max-md:h-[38px] rounded-[10px] px-[16px] max-md:px-2 inline-flex items-center justify-center gap-[8px] text-[13px] max-md:text-[11.5px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-md:w-full whitespace-nowrap"
              onClick={() => setImportOpen(true)}
              title="Bulk import products from CSV"
            >
              <FiUpload /> Bulk Import
            </button>
            <button
              type="button"
              className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[8px] text-[13px] max-md:text-[11.5px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] max-md:w-full whitespace-nowrap"
              onClick={() => navigate("/products/add")}
            >
              <FiPlus /> Add Product
            </button>
          </div>
        </div>

        {/* Error State Banner */}
        {error && (
          <div className="mb-4 p-3.5 bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-xs font-semibold rounded-lg flex items-center justify-between shadow-sm">
            <span>{error}</span>
            <button
              type="button"
              className="px-2.5 py-1 bg-white border border-[#fca5a5] rounded text-xs font-bold text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer"
              onClick={() => fetchProducts()}
            >
              Retry
            </button>
          </div>
        )}

        {/* KPI Cards Row */}
        <ProductsKpis productsList={products} loading={loading} />

        {/* Main Product Management Panel with Split Drawer Layout */}
        <div className={`grid gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out ${drawer ? "grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]" : "grid-cols-1"} max-[768px]:w-full max-[768px]:max-w-full max-[768px]:min-w-0 max-[768px]:overflow-visible`}>
          <section className="bg-white border border-[#c2c6d5]/60 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] overflow-visible max-[768px]:w-full max-[768px]:max-w-full max-[768px]:min-w-0">
            <ProductsFilters
              tabs={PRODUCT_TABS}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              counts={counts}
              query={query}
              onQueryChange={setQuery}
              category={category}
              onCategoryChange={setCategory}
              categoryOptions={categoryOptionsState}
              inventoryStatus={inventoryStatus}
              onInventoryStatusChange={setInventoryStatus}
              onResetFilters={() => {
                setQuery("");
                setCategory("All Categories");
                setInventoryStatus("All Inventory Status");
              }}
              onExportFiltered={() => exportRows(filtered)}
              onRefresh={() => {
                fetchProducts();
                notify("Refreshing", "Fetching latest products from database...");
              }}
              onImportClick={() => setImportOpen(true)}
              loading={loading}
            />

            <ProductsBulkActions
              filteredCount={filtered.length}
              selectedCount={selected.length}
              allSelected={filtered.length > 0 && selected.length === filtered.length}
              onToggleSelectAll={(checked) => setSelected(checked ? filtered.map((x) => x.id) : [])}
              onClearSelection={() =>
                selected.length > 0 ? setSelected([]) : notify("No selection", "No products are currently selected.")
              }
              onBulkPublish={handleBulkPublish}
              onBulkArchive={handleBulkArchive}
              onBulkUnarchive={handleBulkUnarchive}
              onBulkDelete={handleBulkDelete}
              onBulkExport={() => exportRows(filtered.filter((x) => selected.includes(x.id)))}
              onBulkImport={() => setImportOpen(true)}
            />

            <ProductsTable
              products={filtered}
              selected={selected}
              drawerId={drawer?.id}
              loading={loading}
              onToggleSelect={toggleSelect}
              onEditProduct={(p) => navigate(`/products/edit/${p.id}`, { state: { product: p } })}
              onToggleDrawer={(p) => setDrawer((curr) => (curr?.id === p.id ? null : p))}
              onToggleArchive={handleToggleArchive}
              onDeleteProduct={handlePromptDelete}
            />
          </section>

          <AnimatePresence>
            {drawer && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <IntegrationDetailsDrawer
                  item={drawer}
                  title="Product Details"
                  editLabel="Edit Configuration"
                  onClose={() => setDrawer(null)}
                  onEdit={() => {
                    const d = drawer;
                    setDrawer(null);
                    navigate(`/products/edit/${d.id}`, { state: { product: d } });
                  }}
                  onToast={(msg) => notify("Product Action", msg)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Grid: 3 Cards Side-by-Side */}
        <ProductsBottomCards
          products={products}
          loading={loading}
          onOpenCategoriesModal={() => setCategoriesModalOpen(true)}
          onNavigateInventory={(state) => navigate("/inventory", { state })}
          onOpenUpdatesModal={() => setUpdatesModalOpen(true)}
        />
      </div>

      <AnimatePresence>
        {(addOpen || editProduct) && (
          <ProductModal
            product={editProduct}
            categoryTaxonomy={categoryTaxonomyState}
            catalogPathTaxonomy={catalogPathTaxonomyState}
            onClose={() => {
              setAddOpen(false);
              setEditProduct(null);
            }}
            onSave={saveProduct}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {importOpen && (
          <ImportModal
            onClose={() => setImportOpen(false)}
            onImport={bulkImportProducts}
            notify={notify}
            categoryOptions={categoryOptionsState}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {categoriesModalOpen && (
          <TopCategoriesModal
            products={products}
            onClose={() => setCategoriesModalOpen(false)}
            notify={notify}
            onManageCategories={() => navigate("/categories")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lowStockModalOpen && (
          <LowStockModal
            products={products}
            onClose={() => setLowStockModalOpen(false)}
            onEditProduct={(p) => navigate(`/products/edit/${p.id}`, { state: { product: p } })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {updatesModalOpen && (
          <RecentUpdatesModal
            products={products}
            onClose={() => setUpdatesModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {archiveCautionConfig && (
          <ArchiveCautionModal
            config={archiveCautionConfig}
            loading={updating}
            onClose={() => setArchiveCautionConfig(null)}
            onConfirm={handleConfirmArchiveCaution}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteCautionConfig && (
          <ProductDeleteCautionModal
            product={deleteCautionConfig.product}
            isBulk={deleteCautionConfig.isBulk}
            bulkCount={deleteCautionConfig.products?.length || 0}
            loading={isDeleting || updating}
            onClose={() => !isDeleting && setDeleteCautionConfig(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>

      <ProductsToast toast={toast || contextToast} onClose={() => setToast(null)} />
    </div>
  );
}
