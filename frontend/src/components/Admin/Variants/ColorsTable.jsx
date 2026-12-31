import React from "react";
import { FiEdit2, FiTrash2, FiCheckCircle, FiMinusCircle, FiBox } from "react-icons/fi";

export default function ColorsTable({
  colors = [],
  productCounts = {},
  onEditColor,
  onDeleteColor,
}) {
  if (colors.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#ededf8] p-10 text-center text-[#64748b]">
        No colors found. Add a color swatch above.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#ededf8] shadow-[0_2px_8px_rgba(0,0,0,0.02)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#ededf8] bg-[#f8fafc] text-[#475569] font-bold text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4">Swatch</th>
              <th className="py-3 px-3">Color Name</th>
              <th className="py-3 px-3">Hex Value</th>
              <th className="py-3 px-3">RGB / Preview</th>
              <th className="py-3 px-3">Catalog Usage</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ededf8]">
            {colors.map((c) => (
              <tr key={c.id || c.name} className="hover:bg-[#fbfcfe] transition-colors">
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-7 h-7 rounded-full border border-black/15 shadow-sm inline-block shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                  </div>
                </td>
                <td className="py-2.5 px-3 font-extrabold text-[#1e293b]">
                  {c.name}
                </td>
                <td className="py-2.5 px-3">
                  <span className="font-mono text-[11.5px] bg-[#f1f5f9] text-[#0f172a] px-2 py-0.5 rounded border border-[#cbd5e1]">
                    {c.hex}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-4 w-12 rounded border border-black/10"
                      style={{ backgroundColor: c.hex }}
                    />
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-1 font-bold text-[#1e293b] bg-[#f1f5f9] px-2.5 py-0.5 rounded-full text-[11px]">
                    <FiBox size={11} className="text-[#64748b]" />
                    {c.usageCount != null ? c.usageCount : (productCounts[c.name?.toLowerCase()] || 0)}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  {c.status === "Active" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] px-2 py-0.5 rounded-full">
                      <FiCheckCircle size={11} /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] bg-[#f8fafc] border border-[#cbd5e1] px-2 py-0.5 rounded-full">
                      <FiMinusCircle size={11} /> Inactive
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      className="p-1.5 rounded-md hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0056c3] cursor-pointer transition-colors"
                      onClick={() => onEditColor(c)}
                      title="Edit Color"
                    >
                      <FiEdit2 size={13} />
                    </button>
                    <button
                      type="button"
                      className="p-1.5 rounded-md hover:bg-[#fef2f2] text-[#475569] hover:text-[#b91c1c] cursor-pointer transition-colors"
                      onClick={() => onDeleteColor(c)}
                      title="Delete Color"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
