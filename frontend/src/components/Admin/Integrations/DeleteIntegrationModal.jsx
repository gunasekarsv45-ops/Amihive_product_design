import React from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiTrash2, FiX } from "react-icons/fi";

export default function DeleteIntegrationModal({ integration, onClose, onConfirm }) {
  if (!integration) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[110] p-4 max-md:p-2.5 flex items-center justify-center bg-[rgba(14,22,43,0.43)] backdrop-blur-[2px] overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(590px,100%)] my-auto p-[22px] max-md:p-4 rounded-[14px] max-md:rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] overflow-visible"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pb-3.5 border-b border-[#edf0f6] flex items-center justify-between">
          <h2 className="m-0 text-lg font-extrabold text-[#10172f]">Disconnect {integration.name}</h2>
          <button
            className="w-7 h-7 rounded-md border-0 bg-transparent text-[#667085] hover:bg-[#f1f4f9] hover:text-[#10172f] grid place-items-center cursor-pointer transition-colors"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>
        <div className="bg-[#fff5e6] border border-[#fed7aa] rounded-lg p-[10px_12px] flex gap-2.5 items-start mt-3">
          <FiAlertTriangle className="text-[#d97706] text-lg shrink-0 mt-0.5" />
          <div className="text-[11.5px] text-[#92400e] leading-[1.4]">
            <strong>Caution:</strong> Disconnecting this integration will immediately halt all
            automated sync events (products, inventory, payments, or orders) between your store
            and {integration.name}. Active webhooks and API keys will be revoked.
          </div>
        </div>
        <p className="my-3 text-[#536078] text-xs leading-[1.6]">
          Are you sure you want to remove <strong>{integration.name}</strong> from your active
          store integrations?
        </p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border border-[#dfe4ef] bg-white text-[#10172f] hover:bg-[#f8f9fe] hover:border-[#c2c6d5] transition-all cursor-pointer w-full"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border-0 bg-[#d32f2f] text-white shadow-[0_4px_12px_rgba(211,47,47,0.28)] hover:bg-[#b71c1c] transition-all cursor-pointer w-full"
            type="button"
            onClick={() => onConfirm(integration)}
          >
            <FiTrash2 /> Disconnect
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
