import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiTrash2,
  FiAlertTriangle,
  FiTag,
  FiInfo,
  FiPercent,
} from "react-icons/fi";

export default function CouponDeleteModal({
  deleteCaution = null,
  coupon = null,
  onClose,
  onConfirm,
  updating = false,
  loading = false,
}) {
  const targetCoupon = coupon || deleteCaution;
  if (!targetCoupon) return null;

  const isBulk = Boolean(targetCoupon.isBulk || (Array.isArray(targetCoupon.items) && targetCoupon.items.length > 0));
  const bulkItems = isBulk ? (targetCoupon.items || []) : [];

  const isBusy = updating || loading;
  const couponName = targetCoupon.name || "Coupon Promotion";
  const couponCode = targetCoupon.code || "COUPON";

  const statusKey = (targetCoupon.status || "active").toLowerCase();
  const statusBadgeClass =
    statusKey === "active"
      ? "bg-[#ddf7e4] text-[#159a43]"
      : statusKey === "paused"
      ? "bg-[#fef3c7] text-[#92400e]"
      : "bg-[#edf0f5] text-[#667085]";

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[10px_8px] font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !isBusy && onClose && onClose()}
    >
      <motion.div
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_22px_54px_rgba(17,19,27,0.22)] w-[min(520px,100%)] overflow-hidden max-[768px]:w-[calc(100vw-16px)]"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 p-5 pb-3.5 border-b border-[#ededf8] max-[768px]:p-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10.5px] font-extrabold tracking-wider uppercase bg-[#fee2e2] text-[#991b1b] border border-[#fca5a5]">
                <FiAlertTriangle className="text-xs" />
                {isBulk ? "Bulk Caution Notice" : "Caution Notice"}
              </span>
            </div>
            <h2 className="m-0 mt-1.5 text-[19px] font-extrabold text-[#191b23] leading-[1.25]">
              {isBulk ? `Delete ${bulkItems.length} Selected Coupons?` : `Delete "${couponCode}"?`}
            </h2>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors disabled:opacity-50"
            onClick={onClose}
            disabled={isBusy}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-[768px]:p-4 flex flex-col gap-3.5">
          {/* Caution Alert Card */}
          <div className="p-3.5 rounded-xl border border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] flex items-start gap-3 text-xs leading-[1.5]">
            <div className="w-7 h-7 rounded-lg bg-[#ffedd5] text-[#ea580c] grid place-items-center shrink-0 text-sm mt-0.5">
              <FiAlertTriangle />
            </div>
            <div className="flex-1">
              <strong className="block font-bold text-[13px] mb-0.5 text-[#9a3412]">
                Caution: Permanent Deletion
              </strong>
              <span>
                {isBulk ? (
                  <>
                    Are you sure you want to permanently delete these{" "}
                    <strong className="font-bold text-[#7c2d12]">{bulkItems.length} selected coupons</strong>?
                    This will immediately revoke these promotions, invalidate discounts in customer checkouts, and permanently delete their records.
                  </>
                ) : (
                  <>
                    Are you sure you want to permanently delete{" "}
                    <strong className="font-bold text-[#7c2d12]">{couponCode}</strong> ({couponName})?
                    This will immediately revoke all active promotions, invalidate discounts in customer checkouts, and permanently delete the coupon record.
                  </>
                )}
              </span>
              <div className="mt-2 text-[11.5px] text-[#7c2d12] bg-[#ffedd5]/60 rounded-md p-2 border border-[#fed7aa]/60 flex items-start gap-1.5">
                <FiInfo className="shrink-0 mt-0.5 text-[#ea580c]" />
                <span>
                  <strong>Tip:</strong> If you only wish to temporarily stop customers from redeeming discount codes while preserving usage analytics and historical logs, consider using <strong>Pause</strong> instead.
                </span>
              </div>
            </div>
          </div>

          {/* Coupon Summary Preview */}
          {!isBulk ? (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#f3f3fe] border border-[#c2c6d5] grid place-items-center shrink-0 overflow-hidden text-[#0056c3]">
                <FiTag size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <strong className="block text-[13px] font-bold text-[#191b23] truncate">
                    {couponName}
                  </strong>
                  <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#f1f5f9] text-[#0f172a] border border-[#e2e8f0] font-mono">
                    {couponCode}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11.5px] text-[#667085] mt-1 flex-wrap">
                  <span className="font-semibold text-[#0056c3]">
                    {targetCoupon.discount || targetCoupon.type || "Discount"}
                  </span>
                  <span>•</span>
                  {targetCoupon.type && <span>{targetCoupon.type}</span>}
                  {targetCoupon.type && <span>•</span>}
                  {targetCoupon.minOrder != null && (
                    <>
                      <span>Min. Order: ₹{Number(targetCoupon.minOrder).toLocaleString("en-IN")}</span>
                      <span>•</span>
                    </>
                  )}
                  <span>
                    {targetCoupon.used != null ? `${targetCoupon.used} used` : "0 used"}
                  </span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold capitalize ${statusBadgeClass}`}>
                {targetCoupon.status || "Active"}
              </span>
            </div>
          ) : (
            <div className="p-3 bg-[#faf8ff] border border-[#ededf8] rounded-xl max-h-[140px] overflow-y-auto flex flex-col gap-1.5">
              {bulkItems.map((c, i) => (
                <div key={c.id || i} className="flex items-center justify-between text-xs py-1 border-b border-[#f1f5f9] last:border-b-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#1e293b]">{c.code}</span>
                    <span className="text-[#64748b]">({c.name})</span>
                  </div>
                  <span className="text-[11px] text-[#0056c3] font-semibold">{c.discount || c.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-2.5 p-4 border-t border-[#ededf8] bg-[#fdfdfe] max-[768px]:p-3">
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors disabled:opacity-50"
            onClick={onClose}
            disabled={isBusy}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border-0 bg-[#b12626] text-white text-xs font-extrabold hover:bg-[#8f1e1e] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(177,38,38,0.25)] disabled:opacity-50"
            onClick={onConfirm}
            disabled={isBusy}
          >
            <FiTrash2 size={14} />
            {isBusy ? "Deleting..." : isBulk ? `Permanently Delete (${bulkItems.length})` : "Permanently Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
