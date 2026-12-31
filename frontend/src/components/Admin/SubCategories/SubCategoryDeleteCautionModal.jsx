import React from "react";
import { FiAlertTriangle, FiTrash2, FiX } from "react-icons/fi";

export default function SubCategoryDeleteCautionModal({
  isOpen,
  onClose,
  onConfirm,
  item = null,
  items = [],
  loading = false,
}) {
  if (!isOpen) return null;

  const isBulk = Array.isArray(items) && items.length > 0;
  const count = isBulk ? items.length : 1;
  const title = isBulk ? `${count} Subcategories` : item?.name || "Subcategory";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-['Manrope',system-ui,sans-serif]">
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-red-50/50">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-red-100 text-red-600 border border-red-200 flex items-center justify-center shrink-0">
              <FiAlertTriangle size={20} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 m-0">
                Confirm Deletion
              </h3>
              <p className="text-xs text-red-600 font-medium m-0 mt-0.5">
                Irreversible taxonomy operation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <FiX size={15} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          <p className="text-xs text-slate-600 leading-relaxed m-0">
            Are you sure you want to delete{" "}
            <strong className="text-slate-900 font-bold">{title}</strong>?
          </p>
          <div className="mt-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11.5px] text-slate-500 space-y-1">
            <div>• This subcategory node will be removed from navigation menus.</div>
            <div>• Products linked to this subcategory will fallback to the parent category.</div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
          >
            {loading ? (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FiTrash2 size={13} />
            )}
            <span>Delete {isBulk ? `(${count}) Items` : "Subcategory"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
