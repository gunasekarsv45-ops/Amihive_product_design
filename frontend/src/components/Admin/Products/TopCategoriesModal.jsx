import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus, FiDownload, FiLayers } from "react-icons/fi";

export default function TopCategoriesModal({
  products = [],
  onClose,
  notify,
  onAddCategoryClick,
  onManageCategories,
}) {
  const categories = useMemo(() => {
    if (!products || products.length === 0) return [];
    const counts = {};
    const revenueByCat = {};
    const palette = ["#1456c7", "#2f7be8", "#ff7a1a", "#fb4a4a", "#7aa994", "#8e99ad"];

    products.forEach((p) => {
      const cat = p.category ? p.category.split(">")[0].trim() : "General";
      counts[cat] = (counts[cat] || 0) + 1;
      const price = Number(p.price) || 0;
      const stock = Number(p.available) || 0;
      revenueByCat[cat] = (revenueByCat[cat] || 0) + price * stock;
    });

    const total = products.length;
    return Object.entries(counts).map(([name, count], idx) => {
      const sharePct = ((count / total) * 100).toFixed(1);
      const rev = revenueByCat[name] || 0;
      return {
        name,
        count,
        share: `${sharePct}%`,
        revenue: `₹${rev.toLocaleString("en-IN")}`,
        color: palette[idx % palette.length],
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
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_18px_48px_rgba(17,19,27,0.24)] w-[min(640px,100%)] p-6 max-[768px]:p-[16px_12px] max-[768px]:w-[calc(100vw-16px)] max-h-[90vh] overflow-y-auto"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23]">Top Product Categories</h2>
            <div className="text-[11px] text-[#667085] mt-1">Breakdown of catalog distribution and inventory value by category</div>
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
          {categories.length > 0 ? (
            categories.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between p-3 px-3.5 border border-[#ededf8] rounded-[10px] bg-[#f8f9fc]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full inline-block shrink-0" style={{ backgroundColor: c.color }} />
                  <div>
                    <strong className="text-[13px] text-[#10172f] block leading-tight">{c.name}</strong>
                    <div className="text-[11px] text-[#667085] mt-0.5">{c.count} Products ({c.share} catalog share)</div>
                  </div>
                </div>
                <div className="text-right">
                  <strong className="text-[13px] text-[#10172f] block leading-tight">{c.revenue}</strong>
                  <span className="text-[10px] text-[#138a42] font-bold">Active</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-sm font-semibold text-[#667085] flex flex-col items-center justify-center gap-2">
              <FiLayers className="text-3xl text-[#94a3b8]" />
              <span>No categories recorded in product catalog yet.</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 mt-5 pt-3.5 border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:gap-2 max-[768px]:[&>button]:w-full max-[768px]:[&>div]:w-full">
          <div className="flex items-center gap-2 max-[768px]:w-full">
            {onManageCategories && (
              <button
                type="button"
                className="h-[38px] rounded-[9px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:bg-[#dbeafe]"
                onClick={() => {
                  onClose();
                  onManageCategories();
                }}
              >
                <FiLayers /> Go to Categories Page
              </button>
            )}
          </div>
          <div className="flex gap-2 max-[768px]:w-full max-[768px]:flex-col-reverse">
            <button
              type="button"
              className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-[768px]:w-full"
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] max-[768px]:w-full"
              onClick={() => notify("Report Exported", "Category breakdown report saved.")}
            >
              <FiDownload /> Export Report
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
