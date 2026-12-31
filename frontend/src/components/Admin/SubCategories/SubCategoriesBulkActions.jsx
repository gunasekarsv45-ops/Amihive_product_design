import React from "react";
import { FiTrash2, FiCheckSquare, FiX } from "react-icons/fi";

export default function SubCategoriesBulkActions({
  selectedCount = 0,
  onBulkDelete,
  onClearSelection,
}) {
  if (selectedCount === 0) return null;

  return (
    <div className="bg-[#0f172a] text-white rounded-xl px-4 py-3 mb-4 shadow-lg flex items-center justify-between gap-4 flex-wrap animate-in fade-in slide-in-from-bottom-2 duration-150">
      <div className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-md bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">
          <FiCheckSquare size={14} />
        </span>
        <span className="text-xs font-bold">
          {selectedCount} subcategor{selectedCount === 1 ? "y" : "ies"} selected
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBulkDelete}
          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <FiTrash2 size={13} />
          <span>Delete Selected</span>
        </button>

        <button
          type="button"
          onClick={onClearSelection}
          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          title="Deselect all"
        >
          <FiX size={16} />
        </button>
      </div>
    </div>
  );
}
