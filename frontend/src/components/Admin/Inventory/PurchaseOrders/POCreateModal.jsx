import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus, FiTrash2, FiCheck, FiInfo } from "react-icons/fi";

// Today as yyyy-MM-dd in the LOCAL timezone (toISOString would use UTC)
const todayLocal = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const isActiveVendor = (v) =>
  !!v && (!v.status || String(v.status).toUpperCase() === "ACTIVE");

export default function POCreateModal({
  vendors = [],
  products = [],
  loadingVendors = false,
  onClose,
  onCreate,
  isPage = false,
  headerExtra = null,
}) {
  // Only active vendors can be chosen (memoised so the sync effect below is stable)
  const activeVendors = useMemo(
    () => (Array.isArray(vendors) ? vendors.filter(isActiveVendor) : []),
    [vendors]
  );

  // Selectable products (archived products are rejected by the backend)
  const selectableProducts = useMemo(
    () => (Array.isArray(products) ? products.filter((p) => p && !p.archived) : []),
    [products]
  );

  const minDate = todayLocal();

  const [vendorId, setVendorId] = useState(
    activeVendors.length > 0 ? String(activeVendors[0].id) : ""
  );
  // Always a single date in yyyy-MM-dd format (or empty)
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ productId: "", orderedQty: 100 }]);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // FIX: vendors usually arrive AFTER this modal first renders. The select used to
  // display the first vendor while the state stayed "" -> "Please select an active vendor".
  // Keep the state in sync with the vendors that are actually available.
  useEffect(() => {
    if (activeVendors.length === 0) {
      if (vendorId !== "") setVendorId("");
      return;
    }
    const stillValid = activeVendors.some((v) => String(v.id) === String(vendorId));
    if (!stillValid) {
      setVendorId(String(activeVendors[0].id));
    }
  }, [activeVendors, vendorId]);

  const selectedVendor = activeVendors.find((v) => String(v.id) === String(vendorId));

  const totalUnits = items.reduce((sum, item) => sum + (Number(item.orderedQty) || 0), 0);

  const handleAddItem = () => {
    setItems([...items, { productId: "", orderedQty: 50 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  // Products not already chosen in other rows (plus the row's own selection)
  const productsForRow = (index) => {
    const chosenElsewhere = new Set(
      items
        .filter((_, i) => i !== index)
        .map((it) => String(it.productId))
        .filter((v) => v !== "")
    );
    return selectableProducts.filter((p) => !chosenElsewhere.has(String(p.id)));
  };

  const validate = () => {
    const errs = {};
    if (!vendorId) errs.vendorId = "Please select an active vendor";
    if (items.length === 0) errs.items = "At least one item is required";

    if (expectedDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expectedDate)) {
        errs.expectedDate = "Enter a valid date";
      } else if (expectedDate < minDate) {
        errs.expectedDate = "Expected date cannot be in the past";
      }
    }

    const seen = new Set();
    items.forEach((item, idx) => {
      if (!item.productId) errs[`product_${idx}`] = "Please select a product";
      if (item.productId && seen.has(String(item.productId))) {
        errs[`product_${idx}`] = "Product is added more than once";
      }
      seen.add(String(item.productId));
      const q = Number(item.orderedQty);
      if (isNaN(q) || q <= 0) errs[`qty_${idx}`] = "Qty > 0 required";
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    const payload = {
      vendorId: Number(vendorId),
      expectedDate: expectedDate || null,
      notes: notes.trim() || null,
      items: items.map((i) => ({
        productId: Number(i.productId),
        orderedQty: Number(i.orderedQty),
      })),
    };

    Promise.resolve(onCreate(payload))
      .then(() => onClose())
      .catch(() => {})
      .finally(() => setSubmitting(false));
  };

  const formBody = (
    <>
      {/* Header */}
      <header className="px-6 py-4 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc] rounded-t-2xl">
        <div>
          <h2 className="m-0 text-base font-extrabold text-[#11131b]">
            Create Purchase Order
          </h2>
          <p className="m-0 text-xs text-[#64748b] mt-0.5">
            Draft a formal purchase order to send to your vendor via email.
          </p>
        </div>
        <button
          type="button"
          className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] flex items-center justify-center cursor-pointer transition-colors"
          onClick={onClose}
          title="Close"
          aria-label="Close"
        >
          <FiX size={16} />
        </button>
      </header>

      {/* Form Content */}
      <div className="p-6 space-y-5">
        {/* Vendor Selection & Terms */}
        <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Select Vendor <span className="text-red-500">*</span>
            </label>
            {loadingVendors && activeVendors.length === 0 ? (
              <div className="text-xs text-[#64748b] p-2.5 bg-[#f8f9fc] rounded-lg border border-[#ededf8]">
                Loading vendors...
              </div>
            ) : activeVendors.length === 0 ? (
              <div className="text-xs text-red-500 p-2.5 bg-red-50 rounded-lg border border-red-200">
                No active vendors found. Please add an active vendor first.
              </div>
            ) : (
              <select
                className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3] cursor-pointer"
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
              >
                <option value="">-- Select Vendor --</option>
                {activeVendors.map((v) => (
                  <option key={v.id} value={String(v.id)}>
                    {v.name} ({v.vendorCode || `VND-${v.id}`})
                  </option>
                ))}
              </select>
            )}
            {errors.vendorId && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.vendorId}
              </span>
            )}
            {selectedVendor && (
              <div className="mt-1.5 text-[11px] text-[#64748b] flex items-center gap-2">
                <span>Email: <strong className="text-[#191b23]">{selectedVendor.email}</strong></span>
                <span>•</span>
                <span>Terms: <strong className="text-[#191b23]">{selectedVendor.paymentTerms || "NET_30"}</strong></span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Expected Delivery Date
            </label>
            <input
              type="date"
              min={minDate}
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3] cursor-pointer"
            />
            {errors.expectedDate && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.expectedDate}
              </span>
            )}
            <p className="m-0 text-[10.5px] text-[#64748b] mt-1">
              Select an estimated arrival date (today or in the future).
            </p>
          </div>
        </div>

        {/* PO Line Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-[#191b23]">
              Order Items ({items.length}) • Total Units: <strong className="text-[#0056c3]">{totalUnits}</strong>
            </label>
            <button
              type="button"
              className="text-xs font-bold text-[#0056c3] hover:text-[#004094] inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
              onClick={handleAddItem}
            >
              <FiPlus size={14} /> Add Product
            </button>
          </div>

          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-[#ededf8] bg-[#f8f9fc] flex items-center gap-3 max-[600px]:flex-col max-[600px]:items-stretch"
              >
                <div className="flex-1 min-w-0">
                  <label className="block text-[10.5px] font-bold text-[#64748b] mb-1">Product</label>
                  <select
                    className="w-full h-[34px] px-2.5 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3] cursor-pointer"
                    value={item.productId}
                    onChange={(e) => handleItemChange(idx, "productId", e.target.value)}
                  >
                    <option value="">-- Choose Product --</option>
                    {productsForRow(idx).map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.product || p.name} ({p.sku || `SKU-${p.id}`}) — Current: {p.available || 0}
                      </option>
                    ))}
                  </select>
                  {errors[`product_${idx}`] && (
                    <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                      {errors[`product_${idx}`]}
                    </span>
                  )}
                </div>

                <div className="w-28 max-[600px]:w-full">
                  <label className="block text-[10.5px] font-bold text-[#64748b] mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full h-[34px] px-2.5 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3]"
                    value={item.orderedQty}
                    onChange={(e) => handleItemChange(idx, "orderedQty", e.target.value)}
                  />
                  {errors[`qty_${idx}`] && (
                    <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                      {errors[`qty_${idx}`]}
                    </span>
                  )}
                </div>

                {items.length > 1 && (
                  <button
                    type="button"
                    title="Remove item"
                    className="w-8 h-8 rounded-lg border border-[#fee2e2] bg-[#fff1f2] text-red-600 hover:bg-red-100 flex items-center justify-center cursor-pointer transition-colors shrink-0 self-end mb-0.5"
                    onClick={() => handleRemoveItem(idx)}
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Notice */}
        <div className="p-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#1e40af] text-xs flex items-start gap-2">
          <FiInfo size={16} className="shrink-0 mt-0.5 text-[#2563eb]" />
          <div className="leading-relaxed">
            <strong>Receive-Time Unit Cost:</strong> Final procurement cost per unit is recorded at the time of receiving delivery batches from the vendor.
          </div>
        </div>

        {/* Instructions / Notes */}
        <div>
          <label className="block text-xs font-bold text-[#191b23] mb-1">
            Instructions / Notes (Included in Vendor Email)
          </label>
          <textarea
            rows={2}
            placeholder="e.g. Please deliver to Warehouse A before 5 PM. Gate Pass required."
            className="w-full p-2.5 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3] resize-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Actions */}
        <footer className="pt-3 border-t border-[#ededf8] flex items-center justify-end gap-2.5">
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] transition-colors cursor-pointer"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] px-5 rounded-lg border border-[rgb(253,102,29)] bg-[rgb(253,102,29)] text-xs font-bold text-white hover:bg-[rgb(230,90,24)] hover:border-[rgb(230,90,24)] transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60 shadow-sm"
            disabled={submitting || activeVendors.length === 0}
          >
            <FiCheck /> {submitting ? "Creating PO..." : "Create Purchase Order"}
          </button>
        </footer>
      </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-3xl mx-auto">
          {headerExtra && <div className="flex justify-end mb-4">{headerExtra}</div>}
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] overflow-hidden"
            onSubmit={handleSubmit}
          >
            {formBody}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="w-[700px] max-w-[95vw] bg-white rounded-2xl shadow-[0_24px_48px_rgba(25,27,35,0.2)] border border-[#ededf8] overflow-hidden my-auto"
        initial={{ scale: 0.95, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 16 }}
        transition={{ duration: 0.2 }}
      >
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto">
          {formBody}
        </form>
      </motion.div>
    </motion.div>
  );
}