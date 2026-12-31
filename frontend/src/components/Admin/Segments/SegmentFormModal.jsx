import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiSave } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

export default function SegmentFormModal({ modal, onClose, onSave }) {
  const [type, setType] = useState(modal?.segment?.type || "Custom");
  const [status, setStatus] = useState(modal?.segment?.status || "Active");

  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[1100] flex items-center justify-center p-4 max-[650px]:p-[12px_10px] box-border"
      onClick={onClose}
    >
      <motion.div
        className="w-[min(540px,100%)] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full bg-white rounded-xl p-5 max-[650px]:p-[16px_14px] shadow-[0_20px_50px_rgba(0,0,0,0.2)] m-auto max-[650px]:max-h-[88vh] max-[650px]:overflow-y-auto box-border overflow-visible"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3 border-b border-[#edf0f6]">
          <h2 className="m-0 text-lg font-extrabold text-[#10172f]">
            {modal.mode === "edit" ? "Edit Segment" : "Create Segment"}
          </h2>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] text-[#667085] grid place-items-center cursor-pointer p-0 transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 active:scale-105"
            onClick={onClose}
          >
            <FiX size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.target.elements;
            onSave({
              ...(modal.segment || {}),
              id: modal.segment?.id || Date.now(),
              name: form.name.value.trim() || "New Segment",
              type: type,
              customers: Number(form.customers.value || 0),
              status: status,
              description: form.description.value.trim() || "",
              criteria: form.condition.value.trim() || "",
              conditions: [form.condition.value.trim() || "Standard rule"],
              share: modal.segment?.share || "0.0% of total",
              createdOn: modal.segment?.createdOn || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
              createdTime: modal.segment?.createdTime || new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
              updatedOn: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
              updatedTime: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
              icon: modal.segment?.icon || "vip",
              openRate: modal.segment?.openRate || "0.0%",
              revenue: modal.segment?.revenue || 0,
            });
          }}
        >
          <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3 max-[650px]:gap-2.5 mt-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Segment Name</label>
              <input
                name="name"
                defaultValue={modal.segment?.name || ""}
                placeholder="e.g. VIP Customers"
                required
                className="h-[38px] border border-[#dfe4ef] rounded-lg px-3 text-xs text-[#10172f] outline-none transition-colors duration-200 focus:border-[#fd661d] bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Segment Type</label>
              <MasterDropdown
                options={["Custom", "System"]}
                value={type}
                onChange={setType}
                className="w-full block relative"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Estimated Customers</label>
              <input
                type="number"
                name="customers"
                defaultValue={modal.segment?.customers || ""}
                placeholder="e.g. 2500"
                className="h-[38px] border border-[#dfe4ef] rounded-lg px-3 text-xs text-[#10172f] outline-none transition-colors duration-200 focus:border-[#fd661d] bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Status</label>
              <MasterDropdown
                options={["Active", "Inactive"]}
                value={status}
                onChange={setStatus}
                className="w-full block relative"
              />
            </div>

            <div className="col-span-2 max-[650px]:col-span-1 flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Description</label>
              <textarea
                name="description"
                defaultValue={modal.segment?.description || ""}
                placeholder="Describe this segment..."
                className="h-20 p-[8px_12px] border border-[#dfe4ef] rounded-lg text-xs text-[#10172f] outline-none transition-colors duration-200 focus:border-[#fd661d] resize-y bg-white"
              />
            </div>

            <div className="col-span-2 max-[650px]:col-span-1 flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#10172f]">Primary Rule / Condition</label>
              <input
                name="condition"
                defaultValue={modal.segment?.conditions?.[0] || ""}
                placeholder="e.g. Total Spend > ₹25,000"
                className="h-[38px] border border-[#dfe4ef] rounded-lg px-3 text-xs text-[#10172f] outline-none transition-colors duration-200 focus:border-[#fd661d] bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 mt-[18px]">
            <button
              type="button"
              className="h-[38px] px-3.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-[7px] cursor-pointer transition-all duration-200 bg-white text-[#10172f] border border-[#dfe4ef] hover:bg-[#f8f9fc] hover:border-[#10172f] hover:text-[#10172f] hover:-translate-y-px"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-[38px] px-3.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-[7px] cursor-pointer transition-all duration-200 border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.22)] hover:bg-[#e05512] hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(253,102,29,0.32)]"
            >
              <FiSave size={14} /> {modal.mode === "edit" ? "Save Changes" : "Create Segment"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
