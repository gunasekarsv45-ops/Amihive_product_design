import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiClock, FiPackage } from "react-icons/fi";

export default function RecentUpdatesModal({ products = [], onClose }) {
  const updates = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products.slice(0, 10).map((p) => ({
      title: p.name,
      sku: p.sku || (p.id ? `SKU-${p.id}` : "—"),
      action: "Status updated",
      change: p.status || "Active",
      user: "Admin",
      timestamp: p.updated || "Recently",
    }));
  }, [products]);

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.42] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[8px_6px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_18px_48px_rgba(17,19,27,0.24)] w-[min(680px,100%)] p-6 max-[768px]:p-[16px_12px] max-[768px]:w-[calc(100vw-16px)] max-h-[90vh] overflow-y-auto"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23]">Recent Product Updates & Audit Log</h2>
            <div className="text-[11px] text-[#667085] mt-1">Complete timeline of changes across catalog items</div>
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

        <div className="mt-4 grid gap-2.5">
          {updates.length > 0 ? (
            updates.map((u, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 px-3.5 border border-[#ededf8] rounded-[10px] bg-[#f8f9fc]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#e4efff] text-[#1670e8] grid place-items-center shrink-0">
                    <FiPackage size={18} />
                  </div>
                  <div>
                    <strong className="text-[13px] text-[#10172f] block leading-tight">{u.title}</strong>
                    <div className="text-[11px] text-[#667085] mt-0.5">
                      SKU: {u.sku} · {u.action}: <b className="text-[#10172f]">{u.change}</b>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#10172f] font-bold block">by {u.user}</span>
                  <time className="text-[10px] text-[#667085] block mt-0.5">{u.timestamp}</time>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-sm font-semibold text-[#667085] flex flex-col items-center justify-center gap-2">
              <FiClock className="text-3xl text-[#94a3b8]" />
              <span>No recent product updates recorded.</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 mt-5 pt-3.5 border-t border-[#ededf8]">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
