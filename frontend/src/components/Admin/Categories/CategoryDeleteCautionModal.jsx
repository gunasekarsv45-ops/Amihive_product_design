import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiTrash2,
  FiAlertTriangle,
  FiLayers,
  FiInfo,
  FiFolder,
} from "react-icons/fi";

export default function CategoryDeleteCautionModal({
  item = null,
  items = null,
  isSubcategory = false,
  onClose,
  onConfirm,
  loading = false,
}) {
  const targetItems = items && items.length > 0 ? items : item ? [item] : [];
  if (targetItems.length === 0) return null;

  const isBulk = targetItems.length > 1;
  const singleItem = targetItems[0];
  const itemName = isBulk
    ? `${targetItems.length} ${isSubcategory ? "Subcategories" : "Categories"}`
    : singleItem.name || (isSubcategory ? "Subcategory" : "Category");
  const parentName =
    singleItem.parentCat || singleItem.parentCategory || singleItem.category?.name || "";
  const totalProducts = targetItems.reduce(
    (sum, it) => sum + (it.productCount != null ? it.productCount : it.count || 0),
    0
  );
  const totalSubcategories = targetItems.reduce(
    (sum, it) =>
      sum + (Array.isArray(it.subcategories) ? it.subcategories.length : 0),
    0
  );

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[10px_8px] font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !loading && onClose && onClose()}
    >
      <motion.div
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_22px_54px_rgba(17,19,27,0.22)] w-[min(540px,100%)] overflow-hidden max-[768px]:w-[calc(100vw-16px)]"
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
                {isBulk ? "Bulk Caution Notice" : "Caution Notice"}
              </span>
            </div>
            <h2 className="m-0 mt-1.5 text-[19px] font-extrabold text-[#191b23] leading-[1.25]">
              {isBulk
                ? `Delete ${targetItems.length} ${isSubcategory ? "Subcategories" : "Categories"}?`
                : `Delete ${isSubcategory ? "Subcategory" : "Category"} "${itemName}"?`}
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
        <div className="p-5 max-[768px]:p-4 flex flex-col gap-3.5 max-h-[65vh] overflow-y-auto">
          {/* Caution Alert Card */}
          <div className="p-3.5 rounded-xl border border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] flex items-start gap-3 text-xs leading-[1.5]">
            <div className="w-7 h-7 rounded-lg bg-[#ffedd5] text-[#ea580c] grid place-items-center shrink-0 text-sm mt-0.5">
              <FiAlertTriangle />
            </div>
            <div className="flex-1">
              <strong className="block font-bold text-[13px] mb-0.5 text-[#9a3412]">
                Caution: Permanent {isBulk ? "Bulk Deletion" : "Deletion"}
              </strong>
              <span>
                {isBulk ? (
                  <>
                    Are you sure you want to permanently delete{" "}
                    <strong className="font-bold text-[#7c2d12]">
                      {targetItems.length} {isSubcategory ? "subcategories" : "categories"}
                    </strong>
                    ? This action cannot be undone. Products assigned to these items may need to be re-categorized.
                    {!isSubcategory && totalSubcategories > 0 && (
                      <span className="block mt-1 font-semibold text-[#b91c1c]">
                        Notice: These categories contain a combined total of {totalSubcategories} subcategor{totalSubcategories === 1 ? "y" : "ies"}.
                      </span>
                    )}
                  </>
                ) : isSubcategory ? (
                  <>
                    Are you sure you want to permanently delete subcategory{" "}
                    <strong className="font-bold text-[#7c2d12]">"{itemName}"</strong>
                    {parentName ? ` from "${parentName}"` : ""}? Any products assigned to this subcategory may need to be re-categorized.
                  </>
                ) : (
                  <>
                    Are you sure you want to permanently delete parent category{" "}
                    <strong className="font-bold text-[#7c2d12]">"{itemName}"</strong>?
                    This will remove it from your store navigation, filters, and catalog taxonomy.
                    {totalSubcategories > 0 && (
                      <span className="block mt-1 font-semibold text-[#b91c1c]">
                        Notice: This parent category contains {totalSubcategories} subcategor{totalSubcategories === 1 ? "y" : "ies"}.
                      </span>
                    )}
                  </>
                )}
              </span>
              <div className="mt-2 text-[11.5px] text-[#7c2d12] bg-[#ffedd5]/60 rounded-md p-2 border border-[#fed7aa]/60 flex items-start gap-1.5">
                <FiInfo className="shrink-0 mt-0.5 text-[#ea580c]" />
                <span>
                  <strong>Tip:</strong> Storefront URL routes and breadcrumbs mapped to these category slugs will immediately stop resolving. Total affected products: <strong>{totalProducts}</strong>.
                </span>
              </div>
            </div>
          </div>

          {/* Item Preview Card / List */}
          {isBulk ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-[#667085]">
                Selected items ({targetItems.length}):
              </span>
              <div className="max-h-[180px] overflow-y-auto flex flex-col gap-1.5 p-2 bg-[#faf8ff] border border-[#ededf8] rounded-xl">
                {targetItems.map((target, idx) => (
                  <div
                    key={target.id || idx}
                    className="p-2 bg-white rounded-lg border border-[#ededf8] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0">
                        {isSubcategory ? <FiFolder size={13} /> : <FiLayers size={13} />}
                      </div>
                      <strong className="truncate text-[#191b23]">
                        {target.name}
                      </strong>
                      {target.parentCat && (
                        <span className="text-[11px] text-[#667085] truncate">
                          ({target.parentCat})
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-[#667085] shrink-0">
                      {target.productCount || 0} prods
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center shrink-0 overflow-hidden text-[#0056c3]">
                {isSubcategory ? <FiFolder size={22} /> : <FiLayers size={22} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <strong className="block text-[13px] font-bold text-[#191b23] truncate">
                    {itemName}
                  </strong>
                  <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe]">
                    {isSubcategory ? "Level 2 (Subcategory)" : "Level 1 (Parent)"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11.5px] text-[#667085] mt-1 flex-wrap">
                  {singleItem.catalogSection && (
                    <>
                      <span>Section: {singleItem.catalogSection}</span>
                      <span>•</span>
                    </>
                  )}
                  {parentName && (
                    <>
                      <span>Parent: {parentName}</span>
                      <span>•</span>
                    </>
                  )}
                  {!isSubcategory && (
                    <>
                      <span>{totalSubcategories} Subcategories</span>
                      <span>•</span>
                    </>
                  )}
                  <span>{totalProducts} Product{totalProducts === 1 ? "" : "s"}</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold shrink-0 bg-[#ddf7e4] text-[#159a43]">
                Active
              </span>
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
            {loading
              ? "Deleting..."
              : isBulk
              ? `Confirm Delete (${targetItems.length})`
              : "Confirm Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
