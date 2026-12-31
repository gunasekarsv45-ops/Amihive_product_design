import React from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiCheck, FiRotateCcw, FiX } from "react-icons/fi";

export default function SaveSummaryModal({
  changes,
  onClose,
  onConfirm,
  onRollback,
  isNavigating,
}) {
  const riskyKeys = [
    "maintenanceMode",
    "storeMode",
    "publicVisibility",
    "twoFactor",
    "currency",
    "defaultTaxRate",
    "autoRefunds",
    "sessionTimeout",
  ];
  const hasRiskyChanges = changes.some((c) => riskyKeys.includes(c.key));

  return (
    <motion.div
      className="fixed inset-0 z-[110] p-4 bg-[#123B3A]/45 backdrop-blur-[2px] grid place-items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(600px,100%)] max-h-[90vh] overflow-y-auto p-[22px] rounded-2xl bg-white shadow-[0_20px_48px_rgba(18,59,58,0.12)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pb-3.5 border-b border-[#E8EFEA] flex items-center justify-between">
          <div>
            <h2 className="m-0 text-xl leading-[26px] tracking-[-0.015em] font-extrabold text-[#171B1B]">
              {isNavigating ? "Unsaved Changes Warning" : "Review Changed Settings"}
            </h2>
            <p className="m-0 mt-1 text-[#707776] text-[13px] font-normal">
              {isNavigating ? (
                <>
                  You have <span className="font-extrabold text-[#123B3A]">{changes.length}</span> unsaved{" "}
                  {changes.length === 1 ? "change" : "changes"}. Save or roll back before leaving.
                </>
              ) : (
                <>
                  You have modified <span className="font-extrabold text-[#123B3A]">{changes.length}</span>{" "}
                  {changes.length === 1 ? "setting" : "settings"}. Review before saving.
                </>
              )}
            </p>
          </div>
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

        {hasRiskyChanges && (
          <div className="bg-[#fff5e6] border border-[#fed7aa] rounded-lg p-3 flex gap-2.5 items-start mt-3">
            <FiAlertTriangle className="text-[#d97706] text-lg shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-[#92400e] leading-[1.4]">
              <strong>Caution:</strong> One or more modified settings affect live store
              visibility, checkout flow, or security (e.g. Maintenance Mode, Public Visibility,
              Currency, Tax, or 2FA). Please verify carefully before saving.
            </div>
          </div>
        )}

        <div className="my-4 max-h-80 overflow-y-auto flex flex-col gap-2 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {changes.map((item) => (
            <div
              className="flex items-center justify-between gap-3 p-2.5 px-3.5 border border-[#E8EFEA] rounded-[9px] bg-[#f8f9fe]"
              key={item.key}
            >
              <div className="text-[13.5px] font-bold text-[#171B1B]">{item.label}</div>
              <div className="flex items-center gap-2 text-[13px]">
                <span className="text-[#707776] line-through font-semibold">{item.oldValue}</span>
                <span className="text-[#34745F] font-extrabold">→</span>
                <span className="text-[#123B3A] font-extrabold bg-[#123B3A]/[0.08] px-2 py-0.5 rounded-md">
                  {item.newValue}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center flex-wrap gap-2.5 pt-3.5 border-t border-[#E8EFEA]">
          <button
            className="h-10 px-[18px] border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] inline-flex items-center gap-2 justify-center text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] cursor-pointer"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <div className="flex gap-2.5 flex-wrap">
            <button
              className="h-10 px-[18px] border border-[#f3b9be] rounded-lg bg-white text-[#C95F50] inline-flex items-center gap-2 justify-center text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#ffe8e9] cursor-pointer"
              type="button"
              onClick={onRollback}
            >
              <FiRotateCcw /> Roll Back Changes
            </button>
            <button
              className="h-10 px-5 rounded-[10px] bg-[#34745F] text-white inline-flex items-center gap-2 text-xs font-bold tracking-[0.06em] uppercase shadow-[0_4px_12px_rgba(52,116,95,0.22)] cursor-pointer transition-all hover:bg-[#2C604F]"
              type="button"
              onClick={onConfirm}
            >
              <FiCheck /> Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
