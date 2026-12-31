import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiEdit2, FiPackage, FiCheckCircle } from "react-icons/fi";

export default function LowStockModal({ products = [], onClose, onEditProduct }) {
  const alerts = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products
      .filter((p) => {
        const available = Number(p.available) || 0;
        const reorder = Number(p.reorder) || 10;
        return available <= reorder || p.status === "Low Stock" || p.status === "Out of Stock";
      })
      .map((item) => {
        const available = Number(item.available) || 0;
        const isBad = available === 0 || item.status === "Out of Stock";
        return {
          id: item.id,
          name: item.name,
          sku: item.sku || (item.id ? `SKU-${item.id}` : "—"),
          available,
          reorder: item.reorder || 10,
          status: isBad ? "Out of Stock" : "Low Stock",
          level: isBad ? "bad" : "warn",
        };
      });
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
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23]">Low Stock & Inventory Alerts</h2>
            <div className="text-[11px] text-[#667085] mt-1">Items requiring immediate replenishment or stock adjustment</div>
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
          {alerts.length > 0 ? (
            alerts.map((item) => (
              <div
                key={item.id || item.sku}
                className={`flex items-center justify-between p-3 px-3.5 border border-[#ededf8] rounded-[10px] ${
                  item.level === "bad" ? "bg-[#fff5f5]" : "bg-[#fffdf8]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center shrink-0">
                    <FiPackage size={18} className="text-[#0056c3]" />
                  </div>
                  <div>
                    <strong className="text-[13px] text-[#10172f] block leading-tight">{item.name}</strong>
                    <div className="text-[11px] text-[#667085] mt-0.5">
                      SKU: {item.sku} · Reorder Threshold: {item.reorder} units
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5">
                  <div className="text-right">
                    <span className={`text-[13px] font-extrabold block ${item.level === "bad" ? "text-[#d32f2f]" : "text-[#d66c00]"}`}>
                      {item.available} in stock
                    </span>
                    <div className={`text-[10px] font-bold mt-px ${item.level === "bad" ? "text-[#b12626]" : "text-[#d66c00]"}`}>
                      {item.status}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="h-8 px-2.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] inline-flex items-center gap-1.5 text-[11px] font-extrabold cursor-pointer transition-colors"
                    onClick={() => {
                      onClose();
                      onEditProduct(item);
                    }}
                  >
                    <FiEdit2 /> Restock
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-sm font-semibold text-[#667085] flex flex-col items-center justify-center gap-2">
              <FiCheckCircle className="text-3xl text-[#10b981]" />
              <span>All products are adequately stocked. No inventory alerts.</span>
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
