import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus } from "react-icons/fi";

export default function NoteModal({ onClose, onSave }) {
  const [note, setNote] = useState("");

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(480px,100%)] max-md:w-[calc(100vw-20px)] p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] box-border m-auto"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (note.trim()) onSave(note.trim());
        }}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
          <div>
            <h2 className="text-[17px] max-md:text-[15px] font-extrabold text-[#10172f] m-0">Add Optimization Note</h2>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Record a new conversion observation or visual recommendation
            </div>
          </div>
          <button className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0" type="button" onClick={onClose} title="Close" aria-label="Close">
            <FiX size={16} />
          </button>
        </div>
        <div className="mt-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11.5px] font-bold text-[#424753]">Note Content</span>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a performance or optimization observation..."
              className="w-full box-border border border-[#c2c6d5] rounded-lg p-2.5 text-[13px] text-[#191b23] focus:border-[#fd661d] focus:outline-none bg-white font-['Manrope',system-ui,sans-serif]"
            />
          </label>
        </div>
        <div className="mt-[18px] flex justify-end gap-2.5">
          <button className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] transition-colors" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="h-9 px-3.5 rounded-lg border-0 bg-[#fd661d] text-white text-[12px] font-extrabold cursor-pointer hover:bg-[#e25510] shadow-[0_4px_10px_rgba(253,102,29,0.25)] flex items-center gap-1.5 transition-colors" type="submit">
            <FiPlus /> Add Note
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
