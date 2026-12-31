import React from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiX, FiTrash2 } from "react-icons/fi";

export default function BrandDeleteCautionModal({
  brand = null,
  brands = null,
  productsCount = 0,
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  const targetBrands = brands && brands.length > 0 ? brands : brand ? [brand] : [];
  if (targetBrands.length === 0) return null;

  const isBulk = targetBrands.length > 1;
  const single = targetBrands[0];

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
        <div className="flex items-start gap-3 mb-3 text-[#b91c1c]">
          <div className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] grid place-items-center shrink-0">
            <FiAlertTriangle size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded border border-[#fca5a5]">
                {isBulk ? "Bulk Caution Notice" : "Caution Notice"}
              </span>
            </div>
            <h3 className="m-0 text-base font-extrabold text-[#191b23]">
              {isBulk
                ? `Delete ${targetBrands.length} Brands?`
                : `Delete Brand "${single.name}"?`}
            </h3>
            {!isBulk && (
              <span className="text-xs text-[#64748b]">
                Code: {single.code || "N/A"} &bull; Origin: {single.countryOfOrigin || single.origin || "General"}
              </span>
            )}
          </div>
          <button
            type="button"
            className="ml-auto w-8 h-8 rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:text-[#191b23] grid place-items-center cursor-pointer transition-colors"
            onClick={onClose}
            disabled={isDeleting}
          >
            <FiX size={16} />
          </button>
        </div>

        {isBulk && (
          <div className="p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg mb-3">
            <span className="text-xs font-bold text-[#475569] block mb-1.5">
              Target brands to be deleted:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {targetBrands.map((b) => (
                <span
                  key={b.id || b.name}
                  className="text-[11px] font-semibold bg-white border border-[#cbd5e1] text-[#1e293b] px-2 py-0.5 rounded-md"
                >
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-[#475569] leading-relaxed mb-3">
          {isBulk
            ? `Are you sure you want to remove these ${targetBrands.length} brands? This removes them from your active brand library.`
            : `Are you sure you want to remove this brand? This action removes the brand from your active brand library.`}
        </p>

        {productsCount > 0 && (
          <div className="p-3 bg-[#fffbeb] border border-[#fef3c7] rounded-lg text-xs text-[#92400e] mb-4 font-semibold flex items-center gap-2">
            <span>Notice:</span>
            <span>
              {productsCount} product{productsCount > 1 ? "s are" : " is"} currently associated with {isBulk ? "these brands" : "this brand"}. Their brand label will remain untouched in existing orders.
            </span>
          </div>
        )}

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
              ? `Delete ${targetBrands.length} Brands`
              : "Delete Brand"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
