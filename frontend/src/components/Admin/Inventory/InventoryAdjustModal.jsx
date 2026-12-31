import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiAlertTriangle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

export default function InventoryAdjustModal({ item, onClose, onSave }) {
  const isBulk = Array.isArray(item);
  const items = isBulk ? item : item ? [item] : [];
  const singleItem = !isBulk ? item : null;

  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("New Stock");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!item || items.length === 0) return null;

  const numQty = Number(qty);
  const isValidInteger = qty !== "" && !isNaN(numQty) && Number.isInteger(numQty) && numQty !== 0;
  const willClampToZero =
    isValidInteger &&
    singleItem &&
    (singleItem.available ?? 0) + numQty < 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidInteger) {
      setError("Please enter a non-zero whole number (negative to reduce stock).");
      return;
    }
    setError("");
    if (isBulk) {
      onSave({
        ids: items.map((x) => x.id),
        id: items[0].id,
        quantityChange: numQty,
        reason,
        notes,
      });
    } else {
      onSave({
        id: singleItem.id,
        quantityChange: numQty,
        reason,
        notes,
      });
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(640px,100%)] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full max-h-[90vh] max-[650px]:max-h-[88vh] overflow-visible bg-white rounded-xl shadow-[0_18px_50px_rgba(25,27,35,0.12)] p-[18px] max-[650px]:p-3.5 border border-[#c2c6d5] box-border"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="flex justify-between items-start border-b border-[#ededf8] pb-3.5">
          <div>
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23] leading-[1.25] max-[768px]:text-[18px]">
              {isBulk
                ? `Bulk Adjust Stock · ${items.length} Products Selected`
                : `Adjust Stock · ${singleItem?.product}`}
            </h2>
            <div className="text-[11.5px] text-[#667085] mt-1 leading-[1.35]">
              {isBulk
                ? `Apply stock quantity change across all ${items.length} selected products at once.`
                : "Update stock quantities and specify an adjustment reason for audit records."}
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors shrink-0"
            onClick={onClose}
          >
            <FiX size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3 max-[650px]:gap-2.5 mt-3.5">
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">
              {isBulk ? "Selected Count" : "Current Available"}
            </label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-[#f3f3fe] px-3 text-xs font-semibold outline-none box-border text-[#191b23] cursor-not-allowed"
              value={isBulk ? `${items.length} products` : singleItem?.available ?? 0}
              readOnly
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">
              Adjustment Quantity
            </label>
            <input
              type="number"
              step="1"
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. +20 or -5"
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">Reason</label>
            <div className="w-full block relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[38px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-xs [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]">
              <MasterDropdown
                options={[
                  "New Stock",
                  "Damaged",
                  "Returned",
                  "Manual Correction",
                  "Order Adjustment",
                ]}
                value={reason}
                onChange={setReason}
              />
            </div>
          </div>
          <div className="grid gap-1.5 col-span-2 max-[650px]:col-auto">
            <label className="text-xs font-bold text-[#191b23]">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional internal notes"
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border min-h-[70px] resize-y"
            />
          </div>
        </div>

        {error && (
          <div className="mt-3 text-xs font-bold text-[#b12626] bg-[#ffe2df] p-2 rounded-lg">
            {error}
          </div>
        )}

        {willClampToZero && (
          <div className="mt-3 text-[11.5px] font-bold text-[#d66c00] bg-[#fff0d8] p-2 rounded-lg flex items-center gap-1.5">
            <FiAlertTriangle className="shrink-0" />
            <span>Removing more stock than available will clamp the final stock level to 0 on the server.</span>
          </div>
        )}

        <div className="flex justify-end max-[650px]:flex-col-reverse gap-2 mt-4 max-[650px]:w-full [&>button]:max-[650px]:w-full [&>button]:max-[650px]:justify-center">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white hover:bg-[#e25510] transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.2)]"
          >
            {isBulk ? `Save Bulk Adjustment (${items.length})` : "Save Adjustment"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
