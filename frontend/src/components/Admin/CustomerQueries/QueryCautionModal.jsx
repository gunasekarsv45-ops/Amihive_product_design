import React from "react";
import { FiAlertTriangle, FiTrash2, FiX } from "react-icons/fi";

export default function QueryCautionModal({
  isOpen,
  onClose,
  onConfirm,
  target, // ticket object or { count, isBulk: true }
  actionLoading = false,
}) {
  if (!isOpen || !target) return null;

  const isBulk = Boolean(target.isBulk);
  const ticketNumber = target.ticketNumber || (target.id ? `#AMI-${target.id}` : "");
  const patronName = target.fullName || "Patron Customer";
  const patronEmail = target.email || "";

  return (
    <div
      className="fixed inset-0 z-[140] bg-[#10172f]/50 backdrop-blur-[2px] flex items-center justify-center p-4 font-['Manrope',system-ui,sans-serif] animate-fade-in"
      onClick={() => !actionLoading && onClose()}
    >
      <div
        className="w-[min(460px,100%)] p-6 text-center rounded-[16px] bg-white shadow-[0_22px_65px_rgba(16,24,40,0.22)] border border-[#dfe4ef] box-border relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={actionLoading}
          className="absolute top-4 right-4 w-7 h-7 rounded-lg border border-[#c2c6d5] text-[#737785] hover:text-[#191b23] hover:bg-slate-50 flex items-center justify-center transition-all cursor-pointer"
        >
          <FiX className="text-sm" />
        </button>

        {/* Danger Caution Icon */}
        <div className="w-[54px] h-[54px] rounded-full bg-[#ffe8e9] text-[#e5484d] grid place-items-center text-2xl mx-auto mb-3.5 shadow-inner">
          <FiAlertTriangle />
        </div>

        {/* Modal Title */}
        <h3 className="text-[18px] font-extrabold text-[#10172f] m-0 mb-1.5">
          {isBulk ? "Delete Inquiries Caution" : "Delete Inquiry Caution"}
        </h3>

        {/* Description */}
        <p className="text-xs text-[#47516b] m-0 mb-4 leading-relaxed font-semibold">
          {isBulk ? (
            <>
              Are you sure you want to permanently delete{" "}
              <strong className="text-black font-extrabold">{target.count}</strong> selected
              customer inquiries? All conversation threads, attachments, and logs will be permanently removed.
            </>
          ) : (
            <>
              Are you sure you want to permanently delete inquiry{" "}
              <strong className="text-black font-extrabold">{ticketNumber}</strong> from{" "}
              <strong className="text-black font-extrabold">{patronName}</strong>? This action cannot be reversed.
            </>
          )}
        </p>

        {/* Preview Card */}
        {!isBulk && (
          <div className="bg-[#f8faff] border border-[#e2e8f0] rounded-xl p-3 mb-4 text-left flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono text-xs font-extrabold text-[#0056c3] block mb-0.5">
                {ticketNumber}
              </span>
              <strong className="text-xs font-extrabold text-black block truncate" title={patronName}>
                {patronName}
              </strong>
              {patronEmail && (
                <span className="text-[11px] text-black font-medium block truncate" title={patronEmail}>
                  {patronEmail}
                </span>
              )}
            </div>
            {target.category && (
              <span className="text-[10.5px] font-bold px-2 py-1 rounded-md bg-white border border-[#c2c6d5] text-black whitespace-nowrap">
                {target.category}
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="h-10 rounded-lg border border-[#c2c6d5] bg-white font-extrabold text-xs text-[#191b23] hover:bg-slate-50 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={actionLoading}
            className="h-10 rounded-lg border-0 bg-[#e5484d] hover:bg-[#c93b40] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(229,72,77,0.3)] transition-all cursor-pointer disabled:opacity-50"
          >
            <FiTrash2 className="text-xs" />
            <span>{actionLoading ? "Deleting..." : isBulk ? "Delete All" : "Delete Inquiry"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
