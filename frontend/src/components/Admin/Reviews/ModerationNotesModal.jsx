import React from "react";
import { motion } from "framer-motion";
import { FiX, FiFileText } from "react-icons/fi";
import { moderationNotes as defaultModerationNotes } from "./ReviewsShared";

const noteToneClasses = {
  orange: "bg-[#fff0d7] text-[#d77a00] border border-[#ffe1b5]",
  green: "bg-[#ddf6e4] text-[#0b6b1d] border border-[#c0ebd0]",
  blue: "bg-[#e3edff] text-[#0056c3] border border-[#cadcff]",
};

export default function ModerationNotesModal({
  onClose,
  toast,
  onAddNote,
  moderationNotes = defaultModerationNotes,
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(700px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-6 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Review Moderation Notes & Audit Log
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium">
              Internal team observations, quality alerts, and campaign feedback tracking
            </p>
          </div>
          <button
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 shrink-0"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 my-3.5">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase block">
              Logged Notes
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {moderationNotes.length} Notes
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase block">
              Follow-up Status
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {moderationNotes.length > 0 ? "Active" : "Clear"}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase block">
              Team Audit
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              Enabled
            </strong>
          </div>
        </div>

        {moderationNotes.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b]">
            <FiFileText size={32} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No internal moderation notes recorded yet.</p>
          </div>
        ) : (
          <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {moderationNotes.map((item) => {
              const Icon = item.icon || FiFileText;
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
                >
                  <div
                    className={`w-9 h-9 rounded-lg grid place-items-center text-base shrink-0 ${
                      noteToneClasses[item.tone] || noteToneClasses.blue
                    }`}
                  >
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="text-[13px] font-extrabold text-[#10172f] block leading-snug">
                      {item.title}
                    </strong>
                    <span className="text-[11px] text-[#667085] block mt-1">
                      {item.date} · By {item.author || "Admin"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-between items-center mt-4.5 pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:gap-3">
          <button
            className="h-10 px-4 border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#f3f3fe] max-md:w-full"
            type="button"
            onClick={onAddNote}
          >
            + Add New Note
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Moderation notes exported to CSV.",
              });
              onClose();
            }}
          >
            Export Notes (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
