import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiTrendingUp,
  FiTrendingDown,
  FiEdit3,
  FiRefreshCw,
  FiTruck,
} from "react-icons/fi";
import { getInventoryStatusClass } from "./InventoryShared";

export default function InventoryDrawer({
  item,
  onClose,
  onSaveReorder,
  onArchive,
  onAdjust,
  onPO,
  movements = [],
  loadingMovements = false,
}) {
  const [editing, setEditing] = useState(false);
  const [reorder, setReorder] = useState(item?.reorder ?? 0);

  if (!item) return null;

  const wh = item?.warehouse
    ? [[item.warehouse, item.available ?? 0]]
    : [];

  return (
    <div
      className="lg:static lg:inset-auto lg:w-full lg:bg-transparent lg:backdrop-blur-none lg:z-auto fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[90] flex justify-end"
      onClick={onClose}
    >
      <aside
        className="lg:relative lg:right-auto lg:top-auto lg:w-full lg:h-auto lg:max-h-[calc(100vh-140px)] lg:rounded-[10px] lg:border lg:border-[#c2c6d5] lg:shadow-[0_4px_12px_rgba(25,27,35,0.05)] lg:sticky lg:top-4 relative w-[min(540px,100%)] h-full bg-white overflow-y-auto p-5 shadow-[-8px_0_32px_rgba(0,0,0,0.15)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-2.5 pb-3.5 border-b border-[#ededf8]">
          <div className="flex items-center gap-2.5">
            <div className="w-[42px] h-[42px] rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center text-[#0056c3] font-extrabold text-[12px] shrink-0">
              #{(String(item.id).slice(-2) || "01")}
            </div>
            <div>
              <h2 className="text-xl font-extrabold m-0 text-[#191b23]">{item.product}</h2>
              <small className="block mt-0.5 text-[11px] text-[#667085] font-medium mb-1.5">{item.sku}</small>
              <span className={getInventoryStatusClass(item.status)}>
                <i className="w-1.5 h-1.5 rounded-full bg-current" />
                {item.status}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors shrink-0"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {/* 1. Stock Summary */}
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">Stock Summary</h3>
            <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-2.5">
              <div className="p-2.5 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-1">
                <span className="text-[10px] text-[#667085] font-semibold">Available</span>
                <strong className="block text-xs font-bold text-[#191b23]">{item.available ?? 0}</strong>
              </div>
              <div className="p-2.5 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-1">
                <span className="text-[10px] text-[#667085] font-semibold">Reserved</span>
                <strong className="block text-xs font-bold text-[#191b23]">{item.reserved ?? 0}</strong>
              </div>
              <div className="p-2.5 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-1">
                <span className="text-[10px] text-[#667085] font-semibold">Incoming</span>
                <strong className="block text-xs font-bold text-[#191b23]">{item.incoming ?? 0}</strong>
              </div>
              <div className="p-2.5 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-1">
                <span className="text-[10px] text-[#667085] font-semibold">On Hand</span>
                <strong className="block text-xs font-bold text-[#191b23]">
                  {(item.available ?? 0) + (item.reserved ?? 0) + (item.incoming ?? 0)}
                </strong>
              </div>
            </div>
          </div>

          {/* 2. Warehouse Breakdown */}
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">Warehouse Breakdown</h3>
            <div className="grid gap-2.5">
              {wh.length === 0 ? (
                <p className="text-xs text-[#667085] m-0">No warehouse assigned.</p>
              ) : (
                wh.map(([n, v]) => (
                  <div className="grid grid-cols-[1fr_auto] gap-2 items-center" key={n}>
                    <strong className="text-xs font-semibold text-[#191b23]">{n}</strong>
                    <span className="text-xs font-semibold text-[#191b23]">{v} units</span>
                    <div className="col-span-2 h-1.5 rounded-full bg-[#ededf8] overflow-hidden">
                      <i className="block h-full bg-[#0056c3]" style={{ width: `${Math.min(100, Number(v) || 0)}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 3. Recent Stock Movements */}
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">Recent Stock Movements</h3>
            <div className="grid gap-2.5">
              {loadingMovements ? (
                <div className="py-6 text-center text-xs font-semibold text-[#667085]">
                  Loading stock movements...
                </div>
              ) : movements.length === 0 ? (
                <p className="text-xs text-[#667085] m-0">
                  No stock movements recorded yet. (Movements are created when stock is adjusted).
                </p>
              ) : (
                movements.map(([n, v, d, u, notes], idx) => (
                  <div className="grid grid-cols-[auto_1fr_auto] gap-2 items-center" key={idx}>
                    <span className={`w-7 h-7 rounded-full grid place-items-center text-xs ${u ? "bg-[#ddf7e4] text-[#159a43]" : "bg-[#ffe2df] text-[#b12626]"}`}>
                      {u ? <FiTrendingUp /> : <FiTrendingDown />}
                    </span>
                    <div>
                      <strong className="block text-xs font-bold text-[#191b23]">{n}</strong>
                      {notes && <span className="block text-[10.5px] text-[#424753] truncate">{notes}</span>}
                      <small className="text-[10px] text-[#667085] font-medium">{d}</small>
                    </div>
                    <b className={`text-xs font-extrabold ${u ? "text-[#138a42]" : "text-[#b12626]"}`}>{v}</b>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 4. Reorder Settings */}
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">
              Reorder Settings{" "}
              <button
                type="button"
                className="float-right h-[28px] rounded-[7px] px-2.5 inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
                onClick={() => setEditing((v) => !v)}
              >
                <FiEdit3 /> {editing ? "Cancel" : "Edit"}
              </button>
            </h3>
            <div className="grid grid-cols-[150px_1fr] max-sm:grid-cols-1 gap-x-3 gap-y-2 clear-both mt-2">
              <span className="text-xs text-[#667085] font-semibold">Reorder Level</span>
              {editing ? (
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={reorder}
                  onChange={(e) => setReorder(Number(e.target.value))}
                  className="border border-[#c2c6d5] rounded-lg px-2.5 py-1 text-xs outline-none focus:border-[#0056c3] bg-white text-[#191b23] w-28"
                />
              ) : (
                <strong className="text-xs font-bold text-[#191b23]">{item.reorder ?? 0} units</strong>
              )}
              <span className="text-xs text-[#667085] font-semibold">Preferred Warehouse</span>
              <strong className="text-xs font-bold text-[#191b23]">{item.warehouse || "—"}</strong>
            </div>
            {editing && (
              <button
                type="button"
                className="mt-3 h-[34px] rounded-[8px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white hover:bg-[#e25510] transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.2)]"
                onClick={() => {
                  if (onSaveReorder) {
                    onSaveReorder(item.id, reorder);
                  }
                  setEditing(false);
                }}
              >
                Save Reorder Settings
              </button>
            )}
          </div>

          {/* 5. Supplier Information */}
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">Supplier Information</h3>
            <div className="grid grid-cols-[150px_1fr] max-sm:grid-cols-1 gap-x-3 gap-y-2">
              <span className="text-xs text-[#667085] font-semibold">Supplier Name</span>
              <strong className="text-xs font-bold text-[#191b23]">{item.supplier || "—"}</strong>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="sticky bottom-0 bg-white pt-3 pb-1 border-t border-[#ededf8] flex max-sm:flex-col gap-2.5 mt-auto">
          <button
            type="button"
            className="flex-1 h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white hover:bg-[#e25510] transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.2)]"
            onClick={() => onAdjust(item)}
          >
            <FiRefreshCw /> Adjust Stock
          </button>
          <button
            type="button"
            className="flex-1 h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={() => onPO(item)}
          >
            <FiTruck /> Create PO
          </button>
        </div>
      </aside>
    </div>
  );
}
