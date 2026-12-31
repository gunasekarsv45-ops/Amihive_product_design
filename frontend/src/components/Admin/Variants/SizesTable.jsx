import React, { useState } from "react";
import { FiEdit2, FiTrash2, FiPlus, FiTag, FiCheckCircle, FiMinusCircle, FiBox } from "react-icons/fi";

export default function SizesTable({
  sizes = [],
  productCounts = {},
  onEditSize,
  onDeleteSize,
  onAddSizeInGroup,
}) {
  const groups = [
    "Clothes & Apparel",
    "Watches (Dials)",
    "Watches (Straps)",
    "Footwear (UK)",
    "Custom Specs",
  ];

  const [activeGroup, setActiveGroup] = useState("Clothes & Apparel");

  const filteredSizes = sizes.filter((s) => (s.categoryGroup || s.group) === activeGroup);

  return (
    <div className="bg-white rounded-xl border border-[#ededf8] shadow-[0_2px_8px_rgba(0,0,0,0.02)] overflow-hidden">
      {/* Category Group Tabs */}
      <div className="flex border-b border-[#ededf8] bg-[#f8fafc] px-3 pt-2 gap-1 overflow-x-auto [scrollbar-width:none]">
        {groups.map((grp) => {
          const count = sizes.filter((s) => (s.categoryGroup || s.group) === grp).length;
          const isActive = activeGroup === grp;
          return (
            <button
              key={grp}
              type="button"
              className={`py-2 px-3.5 text-xs font-bold rounded-t-lg transition-colors cursor-pointer border-t border-x -mb-px flex items-center gap-1.5 whitespace-nowrap ${
                isActive
                  ? "bg-white text-[#0056c3] border-[#ededf8] border-b-transparent shadow-sm"
                  : "bg-transparent text-[#64748b] border-transparent hover:text-[#191b23]"
              }`}
              onClick={() => setActiveGroup(grp)}
            >
              <span>{grp}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? "bg-[#eff6ff] text-[#0056c3]" : "bg-[#e2e8f0] text-[#64748b]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Subheader with Add action for this group */}
      <div className="p-3.5 flex justify-between items-center border-b border-[#ededf8] bg-[#fbfcfe]">
        <div className="text-xs text-[#64748b]">
          Configured size & spec values under <strong>{activeGroup}</strong>
        </div>
        <button
          type="button"
          className="h-[30px] px-3 rounded-md bg-[#fd661d] text-white text-xs font-bold hover:bg-[#e25510] inline-flex items-center gap-1 cursor-pointer shadow-[0_2px_8px_rgba(253,102,29,0.25)] transition-colors"
          onClick={() => onAddSizeInGroup(activeGroup)}
        >
          <FiPlus size={13} /> Add to {activeGroup.split(" ")[0]}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#ededf8] bg-white text-[#475569] font-bold text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4">Size / Spec Label</th>
              <th className="py-3 px-3">SKU Code Suffix</th>
              <th className="py-3 px-3">Category Group</th>
              <th className="py-3 px-3">Catalog Usage</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ededf8]">
            {filteredSizes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#94a3b8]">
                  No sizes defined in this group. Click above to add one.
                </td>
              </tr>
            ) : (
              filteredSizes.map((s) => (
                <tr key={s.id || s.name} className="hover:bg-[#fbfcfe] transition-colors">
                  <td className="py-2.5 px-4 font-extrabold text-[#191b23]">
                    <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-bold text-[#0f172a]">
                      <FiTag size={11} className="text-[#0056c3]" />
                      {s.name}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-mono text-[11px] bg-[#f8fafc] text-[#475569] px-2 py-0.5 rounded border border-[#e2e8f0]">
                      {s.skuSuffix || s.code || s.name}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#64748b] font-medium">
                    {s.categoryGroup || s.group}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 font-bold text-[#1e293b] bg-[#f1f5f9] px-2.5 py-0.5 rounded-full text-[11px]">
                      <FiBox size={11} className="text-[#64748b]" />
                      {s.usageCount != null ? s.usageCount : (productCounts[s.name?.toLowerCase()] || 0)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {s.status === "Inactive" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] bg-[#f8fafc] border border-[#cbd5e1] px-2 py-0.5 rounded-full">
                        <FiMinusCircle size={11} /> Inactive
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] px-2 py-0.5 rounded-full">
                        <FiCheckCircle size={11} /> {s.status || "Active"}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        className="p-1.5 rounded-md hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0056c3] cursor-pointer transition-colors"
                        onClick={() => onEditSize(s)}
                        title="Edit Size"
                      >
                        <FiEdit2 size={13} />
                      </button>
                      <button
                        type="button"
                        className="p-1.5 rounded-md hover:bg-[#fef2f2] text-[#475569] hover:text-[#b91c1c] cursor-pointer transition-colors"
                        onClick={() => onDeleteSize(s)}
                        title="Delete Size"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
