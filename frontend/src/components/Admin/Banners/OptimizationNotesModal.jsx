import React from "react";
import { motion } from "framer-motion";
import { FiX, FiDownload, FiPlus, FiTrendingUp } from "react-icons/fi";
import { optimizationNotes as defaultOptimizationNotes } from "./BannersShared";

const toneClasses = {
  blue: "bg-[#e0f2fe] text-[#0284c7]",
  green: "bg-[#dcfce7] text-[#16a34a]",
  amber: "bg-[#fef3c7] text-[#d97706]",
  purple: "bg-[#ede9fe] text-[#7c3aed]",
};

export default function OptimizationNotesModal({ notes = defaultOptimizationNotes, onAddNote, onClose, toast = () => {} }) {
  const highImpactCount = notes.filter((n) => n.tone === "purple" || n.impact === "high").length;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(680px,100%)] max-h-[90vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
          <div>
            <h2 className="text-[17px] max-md:text-[15px] font-extrabold text-[#10172f] m-0">Banner Optimization Notes & Growth Tests</h2>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Actionable conversion rate insights and visual testing recommendations
            </div>
          </div>
          <button className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0" type="button" onClick={onClose} title="Close" aria-label="Close">
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 mb-3.5">
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase">
              Total Notes
            </span>
            <strong className="block text-[16px] text-[#10172f] mt-[3px] font-extrabold">
              {notes.length} Insights
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f3fbf6] border border-[#d4f3e1]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              High Impact
            </span>
            <strong className="block text-[16px] text-[#16a34a] mt-[3px] font-extrabold">
              {highImpactCount} Tests
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f8f8ff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Review Status
            </span>
            <strong className="block text-[16px] text-[#0056c3] mt-[3px] font-extrabold">
              {notes.length > 0 ? "100% Current" : "0%"}
            </strong>
          </div>
        </div>

        <div className="flex flex-col gap-2 max-h-[420px] max-md:max-h-[360px] overflow-y-auto pr-1">
          {notes.length === 0 ? (
            <div className="py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No optimization notes or tests recorded yet.
            </div>
          ) : (
            notes.map((n) => {
              const IconComp = typeof n.icon === "function" ? n.icon : FiTrendingUp;
              return (
                <div
                  key={n.id}
                  className="flex items-start gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-[#f8f9fc]"
                >
                  <div className={`w-[34px] h-[34px] rounded-lg grid place-items-center text-[15px] shrink-0 ${toneClasses[n.tone] || "bg-[#f8f8ff] text-[#667085]"}`}>
                    <IconComp />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <strong className="text-[13.5px] font-bold text-[#10172f]">{n.title}</strong>
                      <span className="text-[10.5px] font-bold text-[#667085] bg-white px-2 py-0.5 rounded-full border border-[#ededf8] shrink-0">
                        {n.date} · By {n.author}
                      </span>
                    </div>
                    <div className="text-[12px] text-[#4b5563] mt-[3px] leading-[1.4]">{n.text}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#ededf8] mt-3.5 flex-wrap">
          <button
            className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] inline-flex items-center gap-1.5 transition-colors"
            type="button"
            onClick={onAddNote}
          >
            <FiPlus /> Add Note
          </button>
          <div className="flex items-center gap-2 max-md:w-full max-md:justify-end">
            <button className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] transition-colors" type="button" onClick={onClose}>
              Close
            </button>
            <button
              className="h-9 px-3.5 rounded-lg border-0 bg-[#fd661d] text-white text-[12px] font-extrabold cursor-pointer hover:bg-[#e25510] shadow-[0_4px_10px_rgba(253,102,29,0.25)] flex items-center gap-1.5 transition-colors"
              type="button"
              onClick={() => {
                toast("Optimization notes exported.");
                onClose();
              }}
            >
              <FiDownload /> Export CSV
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
