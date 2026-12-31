import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck } from "react-icons/fi";

export default function ReturnPolicyModal({ policy, onClose, onSave }) {
  const [f, setF] = useState(policy || {});
  const change = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    onSave(f);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(620px,100%)] max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-[0_18px_50px_rgba(25,27,35,0.12)] p-[18px] border border-[#c2c6d5] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full max-[650px]:p-[14px_12px] max-[650px]:max-h-[88vh]"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <div className="flex justify-between items-center border-b border-[#ededf8] pb-3">
          <h2 className="m-0 text-[20px] font-extrabold text-[#191b23] max-[650px]:text-[18px]">Edit Return Policy</h2>
          <button type="button" className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3.5 max-[650px]:grid-cols-1 max-[650px]:gap-2.5">
          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Return Window (Days)</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="windowDays"
              value={f.windowDays || ""}
              onChange={change}
              placeholder="e.g. 7"
              required
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Reverse Pickup Timeline</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="reversePickup"
              value={f.reversePickup || ""}
              onChange={change}
              placeholder="e.g. Free reverse pickup within 24-48 hrs"
              required
            />
          </div>
          <div className="grid gap-1.5" style={{ gridColumn: "1 / 3" }}>
            <label className="text-xs font-extrabold text-[#191b23]">Return Window Summary</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="windowDesc"
              value={f.windowDesc || ""}
              onChange={change}
              placeholder="e.g. Return window is 7 days from delivery date."
              required
            />
          </div>
          <div className="grid gap-1.5" style={{ gridColumn: "1 / 3" }}>
            <label className="text-xs font-extrabold text-[#191b23]">Product Condition Requirement</label>
            <textarea
              name="condition"
              value={f.condition || ""}
              onChange={change}
              rows={2}
              style={{
                width: "100%",
                border: "1px solid var(--admin-outline)",
                borderRadius: "8px",
                padding: "10px",
                fontSize: "13px",
                fontWeight: 600,
                outline: "none",
                fontFamily: "inherit",
                resize: "vertical",
              }}
              required
            />
          </div>
          <div className="grid gap-1.5" style={{ gridColumn: "1 / 3" }}>
            <label className="text-xs font-extrabold text-[#191b23]">Packaging & Tags Requirement</label>
            <textarea
              name="packaging"
              value={f.packaging || ""}
              onChange={change}
              rows={2}
              style={{
                width: "100%",
                border: "1px solid var(--admin-outline)",
                borderRadius: "8px",
                padding: "10px",
                fontSize: "13px",
                fontWeight: 600,
                outline: "none",
                fontFamily: "inherit",
                resize: "vertical",
              }}
              required
            />
          </div>
          <div className="grid gap-1.5" style={{ gridColumn: "1 / 3" }}>
            <label className="text-xs font-extrabold text-[#191b23]">Exceptions & Non-Returnable Items</label>
            <textarea
              name="exceptions"
              value={f.exceptions || ""}
              onChange={change}
              rows={2}
              style={{
                width: "100%",
                border: "1px solid var(--admin-outline)",
                borderRadius: "8px",
                padding: "10px",
                fontSize: "13px",
                fontWeight: 600,
                outline: "none",
                fontFamily: "inherit",
                resize: "vertical",
              }}
              required
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4 max-[650px]:flex-col-reverse max-[650px]:gap-2">
          <button type="button" className="h-10 rounded-[9px] px-3.5 inline-flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] max-[650px]:w-full" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="h-10 rounded-[9px] px-3.5 inline-flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white max-[650px]:w-full">
            <FiCheck /> Save Policy
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
