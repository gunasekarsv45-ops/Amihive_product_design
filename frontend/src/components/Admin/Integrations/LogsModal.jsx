import React from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";

export const defaultIntegrationLogs = [];

export default function LogsModal({ logs = defaultIntegrationLogs, onClose }) {
  return (
    <motion.div
      className="fixed inset-0 z-[110] p-4 max-md:p-2.5 flex items-center justify-center bg-[rgba(14,22,43,0.43)] backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(590px,100%)] max-h-[90vh] max-md:max-h-[86vh] overflow-y-auto p-[22px] max-md:p-4 rounded-[14px] max-md:rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)]"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pb-3.5 border-b border-[#edf0f6] flex items-center justify-between">
          <h2 className="m-0 text-lg font-extrabold text-[#10172f]">Integration Logs</h2>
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
        <div className="grid gap-2.5 mt-4">
          {logs && logs.length > 0 ? (
            logs.map(([time, service, message]) => (
              <div
                className="p-3 border border-[#edf0f6] rounded-full max-md:rounded-xl grid grid-cols-[85px_130px_1fr] max-md:grid-cols-1 gap-3 max-md:gap-1 items-center bg-[#f8f9fe]"
                key={`${time}-${service}`}
              >
                <time className="text-[11px] text-[#657087]">{time}</time>
                <strong className="text-xs font-bold text-[#10172f]">{service}</strong>
                <span className="text-[11px] text-[#657087]">{message}</span>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-xs text-[#657087]">
              No integration logs recorded yet.
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2.5 mt-[18px]">
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.28)] hover:bg-[#e55610] transition-all cursor-pointer"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
