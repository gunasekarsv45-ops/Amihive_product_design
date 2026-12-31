import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiTrash2,
  FiAlertTriangle,
  FiAlertCircle,
  FiPackage,
  FiInfo,
} from "react-icons/fi";

export default function ProductDeleteCautionModal({
  product = null,
  isBulk = false,
  bulkCount = 0,
  onClose,
  onConfirm,
  loading = false,
}) {
  if (!product && !isBulk) return null;

  const count = isBulk ? bulkCount : 1;
  const productName = product?.name || "Product";

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[10px_8px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !loading && onClose && onClose()}
    >
      <motion.div
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_22px_54px_rgba(17,19,27,0.22)] w-[min(520px,100%)] overflow-hidden max-[768px]:w-[calc(100vw-16px)]"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 p-5 pb-3.5 border-b border-[#ededf8] max-[768px]:p-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10.5px] font-extrabold tracking-wider uppercase bg-[#fee2e2] text-[#991b1b] border border-[#fca5a5]">
                <FiAlertTriangle className="text-xs" />
                Caution Notice
              </span>
            </div>
            <h2 className="m-0 mt-1.5 text-[19px] font-extrabold text-[#191b23] leading-[1.25]">
              {isBulk
                ? `Permanently Delete ${count} Selected Products?`
                : `Delete "${productName}"?`}
            </h2>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors disabled:opacity-50"
            onClick={onClose}
            disabled={loading}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-[768px]:p-4 flex flex-col gap-3.5">
          {/* Caution Alert Card */}
          <div className="p-3.5 rounded-xl border border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] flex items-start gap-3 text-xs leading-[1.5]">
            <div className="w-7 h-7 rounded-lg bg-[#ffedd5] text-[#ea580c] grid place-items-center shrink-0 text-sm mt-0.5">
              <FiAlertTriangle />
            </div>
            <div className="flex-1">
              <strong className="block font-bold text-[13px] mb-0.5 text-[#9a3412]">
                Caution: Permanent Deletion
              </strong>
              <span>
                {isBulk
                  ? `You are about to permanently delete ${count} products from your store. All associated catalog records, SKU data, pricing, and variant options will be erased immediately.`
                  : `Are you sure you want to permanently delete "${productName}"? This product and all its variants, SKU numbers, and pricing will be erased from the catalog immediately.`}
              </span>
              <div className="mt-2 text-[11.5px] text-[#7c2d12] bg-[#ffedd5]/60 rounded-md p-2 border border-[#fed7aa]/60 flex items-start gap-1.5">
                <FiInfo className="shrink-0 mt-0.5 text-[#ea580c]" />
                <span>
                  <strong>Tip:</strong> If you only wish to temporarily hide this product from customers while preserving inventory history and order logs, consider using <strong>Archive</strong> instead.
                </span>
              </div>
            </div>
          </div>

          {/* Single Product Preview */}
          {!isBulk && product && (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center shrink-0 overflow-hidden text-[#0056c3]">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FiPackage size={22} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <strong className="block text-[13px] font-bold text-[#191b23] truncate">
                    {product.name}
                  </strong>
                  {product.brandVariant && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#fef3c7] text-[#92400e] shrink-0">
                      {product.brandVariant}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11.5px] text-[#667085] mt-1 flex-wrap">
                  <span>SKU: {product.sku || "N/A"}</span>
                  <span>•</span>
                  <span>{product.category || "General"}</span>
                  <span>•</span>
                  <span className="font-semibold text-[#191b23]">
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </span>
                  <span>•</span>
                  <span>{product.available ?? 0} in stock</span>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold shrink-0 ${
                  product.status?.toLowerCase() === "archived"
                    ? "bg-[#edf0f5] text-[#667085]"
                    : "bg-[#ddf7e4] text-[#159a43]"
                }`}
              >
                {product.status || "Published"}
              </span>
            </div>
          )}

          {/* Bulk Products Preview */}
          {isBulk && (
            <div className="p-3.5 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#ffe8e9] text-[#dc2626] grid place-items-center font-bold">
                  <FiPackage size={16} />
                </div>
                <div>
                  <span className="block font-semibold text-[#667085]">
                    Target Products to Delete:
                  </span>
                  <span className="text-[11px] text-[#94a3b8]">
                    Selected items from the catalog table
                  </span>
                </div>
              </div>
              <strong className="font-extrabold text-[#dc2626] text-base">
                {count} product{count > 1 ? "s" : ""}
              </strong>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-end gap-2.5 p-4 bg-[#faf8ff] border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:[&>button]:w-full">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors disabled:opacity-50"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none text-white bg-[#dc2626] hover:bg-[#b91c1c] shadow-[0_4px_12px_rgba(220,38,38,0.25)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={onConfirm}
            disabled={loading}
          >
            <FiTrash2 />
            {loading ? "Deleting..." : isBulk ? `Delete ${count} Products` : "Confirm Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
