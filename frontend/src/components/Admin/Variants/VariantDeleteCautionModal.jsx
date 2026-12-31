import React from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiX, FiTrash2, FiTag } from "react-icons/fi";

export default function VariantDeleteCautionModal({
  item = null,
  items = null,
  productsCount = 0,
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  const targetItems = items && items.length > 0 ? items : item ? [item] : [];
  if (targetItems.length === 0) return null;

  const isBulk = targetItems.length > 1;
  const single = targetItems[0];
  const isColor = single?.kind === "color";

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[640px]:p-3 font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !isDeleting && onClose && onClose()}
    >
      <motion.div
        className="bg-white rounded-xl border border-[#fee2e2] shadow-[0_20px_50px_rgba(185,28,28,0.18)] w-[min(480px,100%)] p-6 max-[640px]:p-4"
        initial={{ y: 20, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-3 mb-3.5">
          <div className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] grid place-items-center shrink-0">
            <FiAlertTriangle size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded border border-[#fca5a5]">
                {isBulk ? "Bulk Caution Notice" : "Caution Notice"}
              </span>
            </div>
            <h3 className="m-0 text-base font-extrabold text-[#191b23] leading-snug">
              {isBulk
                ? `Delete ${targetItems.length} Variants?`
                : `Delete ${isColor ? "Color Swatch" : "Size / Spec"} "${single.name}"?`}
            </h3>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:text-[#191b23] grid place-items-center cursor-pointer transition-colors"
            onClick={onClose}
            disabled={isDeleting}
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Item details pill */}
        {!isBulk ? (
          <div className="p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg mb-3 flex items-center gap-3">
            {isColor ? (
              <div
                className="w-7 h-7 rounded-full border border-black/15 shadow-inner shrink-0"
                style={{ backgroundColor: single.hex || "#e2e8f0" }}
                title={single.hex}
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] grid place-items-center text-xs font-bold shrink-0">
                <FiTag size={13} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <span className="block text-xs font-bold text-[#191b23] truncate">
                {single.name}
              </span>
              <span className="block text-[11px] text-[#64748b]">
                {isColor
                  ? `Hex: ${single.hex || single.hexCode || "N/A"} • Color Swatch`
                  : `Group: ${single.categoryGroup || single.group || "Specification"} • Code: ${single.skuSuffix || single.code || "N/A"}`}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg mb-3">
            <span className="text-xs font-bold text-[#475569] block mb-1.5">
              Target items to be deleted:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {targetItems.map((it) => (
                <span
                  key={it.id}
                  className="text-[11px] font-semibold bg-white border border-[#cbd5e1] text-[#1e293b] px-2 py-0.5 rounded-md inline-flex items-center gap-1.5"
                >
                  {it.kind === "color" && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: it.hex || "#e2e8f0" }}
                    />
                  )}
                  {it.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Impact Notice */}
        <p className="text-xs text-[#475569] leading-relaxed mb-3">
          {isBulk
            ? `Are you sure you want to permanently delete these ${targetItems.length} variants? They will be removed from future product matrices.`
            : `Are you sure you want to permanently delete this variant? Products relying on this attribute won't offer it in future selections.`}
        </p>

        {productsCount > 0 && (
          <div className="p-3 bg-[#fffbeb] border border-[#fef3c7] rounded-lg text-xs text-[#92400e] mb-4 font-semibold flex items-start gap-2">
            <FiAlertTriangle className="text-sm shrink-0 mt-0.5 text-[#b45309]" />
            <span>
              {productsCount} catalog product{productsCount > 1 ? "s are" : " is"} currently associated with {isBulk ? "these variants" : "this variant"}. Existing order histories will remain preserved.
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#f1f5f9]">
          <button
            type="button"
            className="h-[36px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[36px] px-4 rounded-lg border-0 bg-[#b91c1c] text-white text-xs font-bold hover:bg-[#991b1b] cursor-pointer inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(185,28,28,0.25)] transition-colors disabled:opacity-50"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            <FiTrash2 size={14} />
            {isDeleting
              ? "Deleting..."
              : isBulk
              ? `Delete ${targetItems.length} Variants`
              : "Delete Variant"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
