import React from "react";
import { motion } from "framer-motion";
import { FiX, FiPackage, FiEdit3 } from "react-icons/fi";

export default function InventoryLowStockModal({
  items = [],
  onClose,
  onAdjustStock,
}) {
  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[110] grid place-items-center p-4 max-[650px]:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(680px,100%)] max-[650px]:w-[calc(100vw-20px)] max-h-[90vh] bg-white rounded-xl p-5 max-[650px]:p-3.5 shadow-[0_18px_55px_rgba(25,27,35,0.18)] border border-[#c2c6d5] flex flex-col box-border"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-[#ededf8]">
          <div>
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23]">
              Low Stock & Inventory Alerts
            </h2>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Items requiring immediate stock replenishment
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-base cursor-pointer hover:bg-[#f3f3fe] transition-colors"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>
        <div className="mt-4 grid gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-center text-xs font-semibold text-[#667085]">
              <FiPackage size={24} className="text-[#a0aec0]" />
              <span>No low stock or critical inventory alerts.</span>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between p-3 px-3.5 max-sm:p-2.5 border border-[#ededf8] rounded-[10px] ${
                  item.available <= 5 ? "bg-[#fff5f5]" : "bg-[#fffdf8]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center text-[#0056c3] shrink-0">
                    <FiPackage size={18} />
                  </div>
                  <div>
                    <strong className="text-[13px] text-[#10172f] block font-bold leading-tight">
                      {item.product}
                    </strong>
                    <div className="text-[11px] text-[#667085] mt-0.5">
                      SKU: {item.sku} · Reorder Threshold: {item.reorder} units
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5">
                  <div className="text-right">
                    <span
                      className={`text-[13px] font-extrabold ${
                        item.available <= 5 ? "text-[#b12626]" : "text-[#d66c00]"
                      }`}
                    >
                      {item.available} left
                    </span>
                    <div
                      className={`text-[10px] font-bold mt-px ${
                        item.available <= 5 ? "text-[#b12626]" : "text-[#d66c00]"
                      }`}
                    >
                      {item.available <= 5 ? "Critical Low" : "Low Stock"}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="h-[30px] rounded-[7px] px-2.5 inline-flex items-center justify-center gap-1 text-[11px] font-bold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
                    onClick={() => {
                      onClose();
                      onAdjustStock(item);
                    }}
                  >
                    <FiEdit3 /> Adjust Stock
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="flex justify-end mt-5 pt-3.5 border-t border-[#ededf8]">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
