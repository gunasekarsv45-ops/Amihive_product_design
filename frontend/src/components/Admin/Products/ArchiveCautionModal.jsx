import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiArchive,
  FiRotateCcw,
  FiAlertTriangle,
  FiInfo,
  FiPackage,
} from "react-icons/fi";

export default function ArchiveCautionModal({
  config,
  onClose,
  onConfirm,
  loading = false,
}) {
  if (!config) return null;

  const {
    product = null,
    products = [],
    isBulk = false,
    isArchived = false,
  } = config;

  const count = isBulk ? products.length : 1;
  const targetAction = isArchived ? "unarchive" : "archive";
  const actionLabel = isArchived ? "Unarchive" : "Archive";

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.46] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[10px_8px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_22px_54px_rgba(17,19,27,0.22)] w-[min(510px,100%)] overflow-hidden max-[768px]:w-[calc(100vw-16px)]"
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
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10px] font-extrabold tracking-wider uppercase ${
                  isArchived
                    ? "bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]"
                    : "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
                }`}
              >
                <FiAlertTriangle className="text-xs" />
                Caution Notice
              </span>
            </div>
            <h2 className="m-0 mt-1.5 text-[19px] font-extrabold text-[#191b23] leading-[1.25]">
              {isBulk
                ? `${actionLabel} ${count} Selected Products?`
                : `${actionLabel} "${product?.name || "Product"}"?`}
            </h2>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-[768px]:p-4 flex flex-col gap-3.5">
          {/* Caution Alert Card */}
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-3 text-xs leading-[1.45] ${
              isArchived
                ? "bg-[#f0f9ff] border-[#bae6fd] text-[#075985]"
                : "bg-[#fff7ed] border-[#fed7aa] text-[#9a3412]"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 text-sm mt-0.5 ${
                isArchived
                  ? "bg-[#e0f2fe] text-[#0284c7]"
                  : "bg-[#ffedd5] text-[#ea580c]"
              }`}
            >
              {isArchived ? <FiInfo /> : <FiAlertTriangle />}
            </div>
            <div className="flex-1">
              <strong className="block font-bold text-[12.5px] mb-0.5">
                {isArchived ? "Caution on Unarchiving:" : "Caution on Archiving:"}
              </strong>
              <span>
                {isArchived
                  ? isBulk
                    ? `Restoring ${count} products will return them to Published status, making them available in the catalog.`
                    : `Restoring "${product?.name}" will move its status from Archived to Published, making it available in the catalog.`
                  : isBulk
                  ? `Archiving ${count} products will immediately remove them from the public store, listings, and customer search results. Sales history and stock movements are permanently preserved.`
                  : `Archiving "${product?.name}" will immediately hide it from customer storefronts and search results. Historical orders and ledger entries will remain safe.`}
              </span>
            </div>
          </div>

          {/* Product Summary Preview (for single item) */}
          {!isBulk && product && (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center shrink-0 overflow-hidden text-[#0056c3]">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FiPackage size={20} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <strong className="block text-[13px] font-bold text-[#191b23] truncate">
                  {product.name}
                </strong>
                <div className="flex items-center gap-2 text-[11px] text-[#667085] mt-0.5 flex-wrap">
                  <span>SKU: {product.sku || "N/A"}</span>
                  <span>•</span>
                  <span>Category: {product.category || "General"}</span>
                  <span>•</span>
                  <span>₹{Number(product.price || 0).toLocaleString("en-IN")}</span>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold shrink-0 ${
                  isArchived
                    ? "bg-[#edf0f5] text-[#667085]"
                    : "bg-[#ddf7e4] text-[#159a43]"
                }`}
              >
                {product.status || (isArchived ? "Archived" : "Published")}
              </span>
            </div>
          )}

          {/* Bulk Summary Preview */}
          {isBulk && (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center justify-between text-xs">
              <span className="font-semibold text-[#667085]">
                Target Items to {actionLabel}:
              </span>
              <strong className="font-extrabold text-[#191b23] text-sm">
                {count} product{count > 1 ? "s" : ""}
              </strong>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-end gap-2.5 p-4 bg-[#faf8ff] border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:[&>button]:w-full">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none text-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
              isArchived
                ? "bg-[#0056c3] hover:bg-[#004094] shadow-[0_4px_12px_rgba(0,86,195,0.2)]"
                : "bg-[#dc2626] hover:bg-[#b91c1c] shadow-[0_4px_12px_rgba(220,38,38,0.25)]"
            }`}
            onClick={onConfirm}
            disabled={loading}
          >
            {isArchived ? (
              <>
                <FiRotateCcw /> Confirm Unarchive
              </>
            ) : (
              <>
                <FiArchive /> Confirm Archive
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
