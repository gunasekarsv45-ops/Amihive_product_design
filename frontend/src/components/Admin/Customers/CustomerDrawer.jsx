import React from "react";
import { motion } from "framer-motion";
import { FiX, FiMail, FiPhone, FiTrash2 } from "react-icons/fi";

const getSegmentBadgeStyle = (segment) => {
  switch (segment?.toLowerCase()) {
    case "vip":
      return "bg-[#eee5ff] text-[#7649e9]";
    case "repeat":
      return "bg-[#fff0df] text-[#f07413]";
    case "new":
      return "bg-[#e4efff] text-[#1670e8]";
    case "inactive":
      return "bg-[#ffe8e9] text-[#e53945]";
    default:
      return "bg-[#ededf8] text-[#191b23]";
  }
};

export default function CustomerDrawer({
  customer,
  onClose,
  onToggleStatus,
  onPromptDelete,
  toast = () => {},
}) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[120]" onClick={onClose}>
      <motion.div
        className="fixed top-0 right-0 w-full max-w-[520px] max-[650px]:w-full h-screen bg-white z-[121] p-6 max-[650px]:p-4 overflow-y-auto shadow-[-8px_0_32px_rgba(0,0,0,0.15)] flex flex-col justify-between"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between pb-4 border-b border-[#edf0f6]">
            <div className="flex gap-3.5 items-center">
              <div className="w-[54px] h-[54px] rounded-full bg-[#004094] text-white grid place-items-center text-[18px] font-extrabold shrink-0">
                {customer.avatar}
              </div>
              <div>
                <h2 className="m-0 text-[18px] font-extrabold text-[#191b23]">
                  {customer.name}
                </h2>
                <span
                  className={`inline-flex items-center justify-center h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap mt-1.5 ${getSegmentBadgeStyle(
                    customer.segment
                  )}`}
                >
                  {customer.segment}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="w-[34px] h-[34px] p-0 border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer transition-all duration-150"
              onClick={onClose}
            >
              <FiX size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-[18px]">
            <div className="p-3 border border-[#edf0f6] rounded-[9px] bg-[#f8f9fc]">
              <small className="block text-[10px] text-[#667085] font-bold uppercase">Total Spent</small>
              <strong className="block text-[15px] font-extrabold text-[#191b23] mt-0.5">{customer.spent}</strong>
            </div>
            <div className="p-3 border border-[#edf0f6] rounded-[9px] bg-[#f8f9fc]">
              <small className="block text-[10px] text-[#667085] font-bold uppercase">Total Orders</small>
              <strong className="block text-[15px] font-extrabold text-[#191b23] mt-0.5">{customer.orders} orders</strong>
            </div>
            <div className="p-3 border border-[#edf0f6] rounded-[9px] bg-[#f8f9fc]">
              <small className="block text-[10px] text-[#667085] font-bold uppercase">Status</small>
              <strong
                className={`block text-[15px] font-extrabold mt-0.5 ${
                  customer.status === "Active" ? "text-[#159a43]" : "text-[#e53945]"
                }`}
              >
                {customer.status}
              </strong>
            </div>
            <div className="p-3 border border-[#edf0f6] rounded-[9px] bg-[#f8f9fc]">
              <small className="block text-[10px] text-[#667085] font-bold uppercase">Joined</small>
              <strong className="block text-[15px] font-extrabold text-[#191b23] mt-0.5">{customer.joined}</strong>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-[12px] font-extrabold uppercase text-[#667085] m-0 mb-2.5">Contact Details</h4>
            <div className="flex items-center gap-2.5 text-[12.5px] text-[#2c3448] mb-2">
              <FiMail className="text-[#0056c3] shrink-0" /> {customer.email}
            </div>
            <div className="flex items-center gap-2.5 text-[12.5px] text-[#2c3448] mb-2">
              <FiPhone className="text-[#0056c3] shrink-0" /> {customer.phone}
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 pt-4 mt-6 sticky bottom-0 bg-white border-t border-[#edf0f6]">
          <button
            type="button"
            className="flex-1 h-[38px] px-3 border border-[#c2c6d5] rounded-lg bg-white text-[12px] font-extrabold text-[#191b23] hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer transition-all duration-150 inline-flex items-center justify-center"
            onClick={() => {
              onToggleStatus(customer.id);
              toast(`Status toggled for ${customer.name}`);
            }}
          >
            {customer.status === "Active" ? "Set Inactive" : "Set Active"}
          </button>
          <button
            type="button"
            className="h-[38px] px-3.5 border-0 rounded-lg bg-[#e5484d] hover:bg-[#d63b40] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_4px_12px_rgba(229,72,77,0.22)] transition-all duration-150"
            onClick={() => {
              onClose();
              onPromptDelete(customer);
            }}
          >
            <FiTrash2 /> Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
}
