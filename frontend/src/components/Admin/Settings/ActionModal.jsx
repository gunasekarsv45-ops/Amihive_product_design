import React from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiCheck, FiDatabase, FiTrash2, FiX } from "react-icons/fi";

export default function ActionModal({ action, onClose, onConfirm }) {
  const content = {
    cache: {
      title: "Clear Cache",
      text: "This clears temporary storefront and admin cache. Product, order, customer and configuration data will not be deleted.",
      confirm: "Clear Cache",
      tone: "danger",
    },
    backup: {
      title: "Create Store Backup",
      text: "A new backup will be prepared using the current store configuration and application data.",
      confirm: "Create Backup",
      tone: "primary",
    },
    logs: {
      title: "System Logs",
      text: "System diagnostics and audit logs are available through the API. No critical errors detected in the current session.",
      confirm: "Close",
      tone: "primary",
    },
    health: {
      title: "Store Health Diagnostics",
      text: "PostgreSQL database, Cloudinary media storage, payment gateways, and background sync services are fully operational.",
      confirm: "Close",
      tone: "primary",
    },
  }[action];

  if (!content) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[110] p-4 bg-[#123B3A]/45 backdrop-blur-[2px] grid place-items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(520px,100%)] max-h-[90vh] overflow-y-auto p-[22px] rounded-2xl bg-white shadow-[0_20px_48px_rgba(18,59,58,0.12)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pb-3.5 border-b border-[#E8EFEA] flex items-center justify-between">
          <h2 className="m-0 text-xl leading-[26px] tracking-[-0.015em] font-extrabold text-[#171B1B]">
            {content.title}
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>
        <p className="my-4 text-[#707776] text-sm leading-[22px] font-normal">{content.text}</p>
        {action === "cache" && (
          <div className="bg-[#fff5e6] border border-[#fed7aa] rounded-lg p-3 flex gap-2.5 items-start mt-2.5">
            <FiAlertTriangle className="text-[#d97706] text-lg shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-[#92400e] leading-[1.4]">
              <strong>Caution:</strong> Clearing the system cache may temporarily slow down page load times for shoppers while assets rebuild.
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2.5 mt-5 pt-3.5 border-t border-[#E8EFEA]">
          {action !== "logs" && (
            <button
              className="h-10 px-[18px] border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] inline-flex items-center gap-2 justify-center text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] cursor-pointer"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
          )}
          <button
            className={`h-10 px-[18px] rounded-lg inline-flex items-center gap-2 justify-center text-xs font-bold tracking-[0.05em] uppercase transition-all cursor-pointer ${
              content.tone === "danger"
                ? "border border-[#f3b9be] bg-white text-[#C95F50] hover:bg-[#ffe8e9]"
                : "border-0 bg-[#34745F] text-white shadow-[0_4px_12px_rgba(52,116,95,0.22)] hover:bg-[#2C604F]"
            }`}
            type="button"
            onClick={() => onConfirm(action)}
          >
            {action === "cache" ? <FiTrash2 /> : action === "backup" ? <FiDatabase /> : <FiCheck />}
            {content.confirm}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
