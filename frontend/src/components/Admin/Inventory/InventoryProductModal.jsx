import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiPlus,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiRefreshCw,
  FiPackage,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { inventoryCategories, inventoryWarehouses } from "./InventoryShared";

export default function InventoryProductModal({
  onClose,
  onCreate,
  categories = inventoryCategories,
  warehouses = inventoryWarehouses,
  vendors = [],
  isPage = false,
  initialData = null,
  headerExtra = null,
}) {
  const catOptions = (categories || []).filter((c) => c !== "All Categories");
  const whOptions = (warehouses || []).filter((w) => w !== "All Warehouses");
  const vendorNames = Array.isArray(vendors)
    ? vendors.map((v) => v.name || v.companyName || v).filter(Boolean)
    : [];

  const [f, setF] = useState({
    product: initialData?.product || initialData?.name || "",
    sku: initialData?.sku || "",
    variant: initialData?.variant || "",
    category: initialData?.category || catOptions[0] || "General",
    available: initialData?.available != null ? initialData.available : 10,
    reserved: initialData?.reserved != null ? initialData.reserved : 0,
    incoming: initialData?.incoming != null ? initialData.incoming : 0,
    reorder: initialData?.reorder != null ? initialData.reorder : 10,
    price: initialData?.price != null ? initialData.price : "",
    supplier: initialData?.supplier || (vendorNames[0] || ""),
    warehouse: initialData?.warehouse || whOptions[0] || "Central Warehouse",
    notes: initialData?.notes || "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const change = (e) => {
    const { name, value } = e.target;
    setF((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleGenerateSku = () => {
    const prefix = f.product
      ? f.product.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "PRD")
      : "PRD";
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setF((prev) => ({ ...prev, sku: `SKU-${prefix}-${randomNum}` }));
  };

  // Live computed status
  const availableCount = Number(f.available) || 0;
  const reorderCount = Number(f.reorder) || 10;
  const liveStatus =
    availableCount <= 0
      ? "Out of Stock"
      : availableCount <= reorderCount
      ? "Low Stock"
      : "In Stock";

  const statusStyles = {
    "In Stock": "bg-[#e8f8ee] text-[#127e3d] border-[#b4e7c3]",
    "Low Stock": "bg-[#fff7e6] text-[#b36b00] border-[#ffd599]",
    "Out of Stock": "bg-[#ffe2df] text-[#b12626] border-[#f3b3ad]",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!f.product.trim()) {
      setErrorMsg("Product name is required.");
      return;
    }
    if (!f.sku.trim()) {
      setErrorMsg("SKU is required.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const payload = {
        ...f,
        id: initialData?.id || `P${Date.now()}`,
        product: f.product.trim(),
        sku: f.sku.trim().toUpperCase(),
        variant: f.variant.trim(),
        category: f.category || "General",
        supplier: f.supplier.trim(),
        warehouse: f.warehouse || "Central Warehouse",
        available: availableCount,
        reserved: Number(f.reserved) || 0,
        incoming: Number(f.incoming) || 0,
        reorder: reorderCount,
        price: Number(f.price) || 0,
        status: liveStatus,
        updated: new Date().toLocaleString("en-IN"),
        archived: false,
      };

      if (onCreate) {
        await onCreate(payload);
      }
    } catch (err) {
      console.error("Failed to save inventory product:", err);
      setErrorMsg(err?.message || "Failed to save inventory product.");
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <>
      <div className="flex justify-between items-start border-b border-[#ededf8] pb-3.5 max-[768px]:pb-3">
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2.5">
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23] leading-[1.25] max-[768px]:text-[18px]">
              {initialData ? "Edit Inventory Product" : "Add Inventory Product"}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border inline-flex items-center gap-1 ${
                statusStyles[liveStatus]
              }`}
            >
              {liveStatus === "In Stock" && <FiCheckCircle size={11} />}
              {liveStatus === "Low Stock" && <FiAlertTriangle size={11} />}
              {liveStatus === "Out of Stock" && <FiAlertCircle size={11} />}
              <span>{liveStatus}</span>
            </span>
          </div>
          <div className="text-[11.5px] text-[#667085] mt-1 leading-[1.35] max-[768px]:text-[11px]">
            Configure stock quantities, SKU, warehouse allocation, reorder threshold, and supplier details.
          </div>
        </div>
        <button
          type="button"
          className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors shrink-0 cursor-pointer"
          onClick={onClose}
          title="Close"
          aria-label="Close"
        >
          <FiX size={16} />
        </button>
      </div>

      {errorMsg && (
        <div className="mt-3 p-3 rounded-lg bg-[#ffe2df] border border-[#f3b3ad] text-[#b12626] text-xs font-bold flex items-center gap-2">
          <FiAlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3.5 mt-4">
        {/* Product Name */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">
            Product Name *
          </label>
          <input
            name="product"
            value={f.product}
            onChange={change}
            required
            placeholder="e.g. Vintage Automatic Chronograph"
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-1 focus:ring-[#0056c3]/20 transition-all box-border"
          />
        </div>

        {/* SKU with Auto-generate helper */}
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#191b23]">SKU (Stock Keeping Unit) *</label>
            <button
              type="button"
              onClick={handleGenerateSku}
              className="text-[11px] font-bold text-[#0056c3] hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
            >
              <FiRefreshCw size={10} /> Auto-generate
            </button>
          </div>
          <input
            name="sku"
            value={f.sku}
            onChange={change}
            required
            placeholder="e.g. SKU-WAT-1042"
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-1 focus:ring-[#0056c3]/20 transition-all box-border uppercase"
          />
        </div>

        {/* Variant */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Variant / Specification</label>
          <input
            name="variant"
            value={f.variant}
            onChange={change}
            placeholder="e.g. 42mm / Silver Stainless Steel"
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-1 focus:ring-[#0056c3]/20 transition-all box-border"
          />
        </div>

        {/* Category */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Category</label>
          {catOptions.length > 0 ? (
            <div className="w-full block relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[38px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-xs [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]">
              <MasterDropdown
                options={catOptions}
                value={f.category}
                onChange={(val) => setF((prev) => ({ ...prev, category: val }))}
              />
            </div>
          ) : (
            <input
              name="category"
              value={f.category}
              onChange={change}
              placeholder="Enter category"
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
            />
          )}
        </div>

        {/* Warehouse */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Warehouse</label>
          {whOptions.length > 0 ? (
            <div className="w-full block relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[38px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-xs [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]">
              <MasterDropdown
                options={whOptions}
                value={f.warehouse}
                onChange={(val) => setF((prev) => ({ ...prev, warehouse: val }))}
              />
            </div>
          ) : (
            <input
              name="warehouse"
              value={f.warehouse}
              onChange={change}
              placeholder="Enter warehouse"
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
            />
          )}
        </div>

        {/* Supplier / Vendor */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Supplier / Vendor</label>
          {vendorNames.length > 0 ? (
            <div className="w-full block relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[38px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-xs [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]">
              <MasterDropdown
                options={vendorNames}
                value={f.supplier || vendorNames[0]}
                onChange={(val) => setF((prev) => ({ ...prev, supplier: val }))}
              />
            </div>
          ) : (
            <input
              name="supplier"
              value={f.supplier}
              onChange={change}
              placeholder="e.g. Apex Timepieces Ltd"
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
            />
          )}
        </div>

        {/* Quantities Row */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">
            Available Stock (Quantity) *
          </label>
          <input
            type="number"
            min="0"
            name="available"
            value={f.available}
            onChange={change}
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Reserved Stock</label>
          <input
            type="number"
            min="0"
            name="reserved"
            value={f.reserved}
            onChange={change}
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Incoming Stock</label>
          <input
            type="number"
            min="0"
            name="incoming"
            value={f.incoming}
            onChange={change}
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">
            Reorder Level (Alert Threshold)
          </label>
          <input
            type="number"
            min="0"
            name="reorder"
            value={f.reorder}
            onChange={change}
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>

        {/* Unit Price */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Unit Cost / Price (₹)</label>
          <input
            type="number"
            min="0"
            name="price"
            value={f.price}
            onChange={change}
            placeholder="e.g. 14999"
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>

        {/* Notes */}
        <div className="grid gap-1.5">
          <label className="text-xs font-bold text-[#191b23]">Internal Notes (Optional)</label>
          <input
            name="notes"
            value={f.notes}
            onChange={change}
            placeholder="e.g. Batch #401 stored in aisle 4"
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
          />
        </div>
      </div>

      <div className="flex justify-end max-[650px]:flex-col-reverse gap-2 mt-5 pt-3.5 border-t border-[#ededf8] [&>button]:max-[650px]:w-full [&>button]:max-[650px]:justify-center">
        <button
          type="button"
          className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !f.product.trim() || !f.sku.trim()}
          className="h-[38px] rounded-[9px] px-5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white hover:bg-[#e25510] transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiPlus /> {submitting ? "Adding..." : "Add Product to Inventory"}
        </button>
      </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-3xl mx-auto">
          {headerExtra && <div className="flex justify-end mb-4">{headerExtra}</div>}
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-[768px]:p-4"
            onSubmit={handleSubmit}
          >
            {formContent}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(640px,100%)] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full max-h-[90vh] max-[650px]:max-h-[88vh] overflow-y-auto overflow-x-visible bg-white rounded-xl shadow-[0_18px_50px_rgba(25,27,35,0.12)] p-[18px] max-[650px]:p-3.5 border border-[#c2c6d5] box-border"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}
