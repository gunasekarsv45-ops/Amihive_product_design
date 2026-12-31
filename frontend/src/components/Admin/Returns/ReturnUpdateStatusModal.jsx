import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiCheckCircle,
  FiSlash,
  FiAlertTriangle,
  FiClock,
  FiTruck,
  FiPackage,
  FiDollarSign,
  FiCornerDownRight,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

const PRESET_REJECTION_REASONS = [
  "Outside 7-day return policy window",
  "Item used, altered, or damaged by customer",
  "Missing original tags, packaging, or warranty certificate",
  "Customized, resized, or engraved piece",
  "Product defect not verifiable / false claim",
  "Duplicate return request",
];

const ALL_RETURN_STATUSES = [
  "Pending Approval",
  "Approved",
  "Pickup Scheduled",
  "Received",
  "Refunded",
  "Rejected",
];

export default function ReturnUpdateStatusModal({
  item,
  initialAction = null,
  onClose,
  onConfirm,
  updating = false,
}) {
  if (!item) return null;

  const currentNormalized = useMemo(() => {
    const raw = String(item.status || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (raw === "pending" || raw === "pendingapproval" || raw === "requested") {
      return "PENDING";
    }
    if (raw === "approved") return "APPROVED";
    if (raw === "pickupscheduled" || raw === "pickup") return "PICKUP_SCHEDULED";
    if (raw === "received" || raw === "itemreceived") return "RECEIVED";
    if (raw === "refunded") return "REFUNDED";
    if (raw === "rejected") return "REJECTED";
    return "PENDING";
  }, [item.status]);

  // Determine initial action / selected target
  const [actionChoice, setActionChoice] = useState(() => {
    if (initialAction === "Reject" || initialAction === "Rejected") return "REJECT";
    if (initialAction === "Approve" || initialAction === "Approved") return "APPROVE";
    if (currentNormalized === "PENDING") return "APPROVE";
    if (currentNormalized === "APPROVED") return "PICKUP_SCHEDULED";
    if (currentNormalized === "PICKUP_SCHEDULED") return "RECEIVED";
    if (currentNormalized === "RECEIVED") return "REFUNDED";
    return "";
  });

  const [customStatus, setCustomStatus] = useState("");
  const [adminComment, setAdminComment] = useState(item.adminComment || item.comments || "");
  const [validationError, setValidationError] = useState("");

  const isPending = currentNormalized === "PENDING";
  const isFinalized = currentNormalized === "REFUNDED" || currentNormalized === "REJECTED";

  // Compute what newStatus will be saved
  const targetStatus = useMemo(() => {
    if (customStatus) return customStatus;

    if (actionChoice === "APPROVE") return "Approved";
    if (actionChoice === "REJECT") return "Rejected";
    if (actionChoice === "PICKUP_SCHEDULED") return "Pickup Scheduled";
    if (actionChoice === "RECEIVED") return "Received";
    if (actionChoice === "REFUNDED") return "Refunded";

    return item.status || "Approved";
  }, [actionChoice, customStatus, item.status]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError("");

    // Validate rejection reason
    if (targetStatus === "Rejected" && !adminComment.trim()) {
      setValidationError("Please provide a reason or note for rejecting this return request.");
      return;
    }

    const payload = {
      status: targetStatus,
      adminComment: adminComment.trim(),
      note: adminComment.trim(),
      refundStatus: targetStatus === "Refunded" ? "Refunded" : targetStatus === "Rejected" ? "-" : "Pending",
    };

    onConfirm(payload);
  };

  const handleApplyPreset = (reason) => {
    setAdminComment((prev) => (prev ? `${prev}. ${reason}` : reason));
    setValidationError("");
  };

  return (
    <motion.div
      className="fixed inset-0 z-[120] bg-[#191b23]/55 backdrop-blur-[4px] grid place-items-center p-4 max-sm:p-2 overflow-y-auto font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={!updating ? onClose : undefined}
    >
      <motion.section
        className="w-[min(560px,100%)] bg-white border border-[#c2c6d5] rounded-[14px] shadow-[0_20px_60px_rgba(25,27,35,0.18)] overflow-hidden my-auto max-sm:rounded-xl"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-5 pb-4 border-b border-[#ededf8] max-sm:p-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#0056c3] bg-[#eef4ff] px-2.5 py-0.5 rounded-full border border-[#c9ddff]">
                Return Order
              </span>
              <strong className="text-sm font-extrabold text-[#191b23]">{item.id}</strong>
            </div>
            <h2 className="m-0 mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-[#191b23] max-sm:text-lg">
              {isPending ? "Review & Update Return" : "Update Return Status"}
            </h2>
          </div>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#191b23] hover:bg-[#f3f3fe] cursor-pointer transition-colors shrink-0 disabled:opacity-50"
            onClick={onClose}
            disabled={updating}
          >
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 grid gap-4 max-sm:p-3.5 max-sm:gap-3">
          {/* Quick Summary Card */}
          <div className="p-3 bg-[#f8f9fe] border border-[#ededf8] rounded-xl grid grid-cols-2 gap-2 text-xs max-sm:grid-cols-1">
            <div>
              <span className="text-[#64748b] block font-semibold text-[11px]">Original Order</span>
              <strong className="text-[#191b23] font-bold">{item.order || "—"}</strong>
            </div>
            <div>
              <span className="text-[#64748b] block font-semibold text-[11px]">Customer</span>
              <strong className="text-[#191b23] font-bold">{item.customer || "—"}</strong>
              {item.email && <span className="text-[#737785] block text-[10.5px] truncate">{item.email}</span>}
            </div>
            <div>
              <span className="text-[#64748b] block font-semibold text-[11px]">Return Reason</span>
              <strong className="text-[#191b23] font-bold">{item.reason || "—"}</strong>
            </div>
            <div>
              <span className="text-[#64748b] block font-semibold text-[11px]">Refund Value</span>
              <strong className="text-[#168447] font-bold">
                ₹{(item.refund || 0).toLocaleString("en-IN")}
              </strong>
            </div>
          </div>

          {/* Current Status Pill */}
          <div className="flex items-center justify-between gap-3 p-2.5 px-3.5 border border-[#ededf8] bg-[#fdfdfe] rounded-lg">
            <span className="text-xs text-[#424753] font-semibold">Current Status</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#ededf8] text-[#191b23]">
              <FiClock size={13} /> {item.status || "Pending Approval"}
            </span>
          </div>

          {/* If the return is finalized */}
          {isFinalized ? (
            <div className="p-4 bg-[#f8f9fe] border border-[#ededf8] rounded-xl text-center text-xs text-[#64748b]">
              <p className="m-0 font-bold text-[#191b23] text-sm mb-1">
                This return request is {item.status}.
              </p>
              <p className="m-0">
                Finalized return requests cannot be transitioned to a different status automatically.
              </p>
            </div>
          ) : isPending ? (
            /* Action Choice for Pending Returns */
            <div className="grid gap-2.5">
              <label className="text-xs font-extrabold text-[#191b23]">
                Decision: Approve or Reject Return Request
              </label>

              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                {/* Option: APPROVE */}
                <button
                  type="button"
                  onClick={() => {
                    setActionChoice("APPROVE");
                    setCustomStatus("");
                    setValidationError("");
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col gap-1.5 ${
                    actionChoice === "APPROVE"
                      ? "bg-[#f0fdf4] border-[#86efac] shadow-[0_0_0_2px_#22c55e]"
                      : "bg-white border-[#c2c6d5] hover:border-[#86efac] hover:bg-[#f0fdf4]/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-full grid place-items-center text-sm ${
                        actionChoice === "APPROVE"
                          ? "bg-[#22c55e] text-white"
                          : "bg-[#e2e8f0] text-[#64748b]"
                      }`}
                    >
                      <FiCheckCircle />
                    </div>
                    <strong className="text-[13px] font-extrabold text-[#191b23]">
                      Approve Return
                    </strong>
                  </div>
                  <span className="text-[11px] text-[#475569] leading-snug">
                    Accept request and allow pickup scheduling.
                  </span>
                </button>

                {/* Option: REJECT */}
                <button
                  type="button"
                  onClick={() => {
                    setActionChoice("REJECT");
                    setCustomStatus("");
                    setValidationError("");
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col gap-1.5 ${
                    actionChoice === "REJECT"
                      ? "bg-[#fef2f2] border-[#fca5a5] shadow-[0_0_0_2px_#ef4444]"
                      : "bg-white border-[#c2c6d5] hover:border-[#fca5a5] hover:bg-[#fef2f2]/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-full grid place-items-center text-sm ${
                        actionChoice === "REJECT"
                          ? "bg-[#ef4444] text-white"
                          : "bg-[#e2e8f0] text-[#64748b]"
                      }`}
                    >
                      <FiSlash />
                    </div>
                    <strong className="text-[13px] font-extrabold text-[#191b23]">
                      Reject Return
                    </strong>
                  </div>
                  <span className="text-[11px] text-[#475569] leading-snug">
                    Decline request and notify customer with reason.
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Workflow Progression for Active Returns */
            <div className="grid gap-2.5">
              <label className="text-xs font-extrabold text-[#191b23]">
                Next Workflow Action
              </label>

              <div className="grid gap-2">
                {currentNormalized === "APPROVED" && (
                  <button
                    type="button"
                    onClick={() => {
                      setActionChoice("PICKUP_SCHEDULED");
                      setCustomStatus("");
                      setValidationError("");
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                      actionChoice === "PICKUP_SCHEDULED"
                        ? "bg-[#eff6ff] border-[#93c5fd] shadow-[0_0_0_2px_#3b82f6]"
                        : "bg-white border-[#c2c6d5] hover:bg-[#eff6ff]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#3b82f6] text-white grid place-items-center text-sm">
                        <FiTruck />
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-[#191b23]">
                          Schedule Reverse Pickup
                        </strong>
                        <span className="text-[11px] text-[#64748b]">
                          Assign courier pickup for customer handover.
                        </span>
                      </div>
                    </div>
                    <FiCornerDownRight className="text-[#3b82f6]" />
                  </button>
                )}

                {(currentNormalized === "APPROVED" || currentNormalized === "PICKUP_SCHEDULED") && (
                  <button
                    type="button"
                    onClick={() => {
                      setActionChoice("RECEIVED");
                      setCustomStatus("");
                      setValidationError("");
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                      actionChoice === "RECEIVED"
                        ? "bg-[#f5f3ff] border-[#c4b5fd] shadow-[0_0_0_2px_#8b5cf6]"
                        : "bg-white border-[#c2c6d5] hover:bg-[#f5f3ff]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#8b5cf6] text-white grid place-items-center text-sm">
                        <FiPackage />
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-[#191b23]">
                          Mark as Received
                        </strong>
                        <span className="text-[11px] text-[#64748b]">
                          Item returned to facility and ready for quality check.
                        </span>
                      </div>
                    </div>
                    <FiCornerDownRight className="text-[#8b5cf6]" />
                  </button>
                )}

                {currentNormalized === "RECEIVED" && (
                  <button
                    type="button"
                    onClick={() => {
                      setActionChoice("REFUNDED");
                      setCustomStatus("");
                      setValidationError("");
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                      actionChoice === "REFUNDED"
                        ? "bg-[#f0fdf4] border-[#86efac] shadow-[0_0_0_2px_#22c55e]"
                        : "bg-white border-[#c2c6d5] hover:bg-[#f0fdf4]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#22c55e] text-white grid place-items-center text-sm">
                        <FiDollarSign />
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-[#191b23]">
                          Approve & Mark Refunded
                        </strong>
                        <span className="text-[11px] text-[#64748b]">
                          Complete refund disbursement of ₹{(item.refund || 0).toLocaleString("en-IN")}.
                        </span>
                      </div>
                    </div>
                    <FiCornerDownRight className="text-[#22c55e]" />
                  </button>
                )}

                {/* Option to Reject at any point */}
                <button
                  type="button"
                  onClick={() => {
                    setActionChoice("REJECT");
                    setCustomStatus("");
                    setValidationError("");
                  }}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                    actionChoice === "REJECT"
                      ? "bg-[#fef2f2] border-[#fca5a5] shadow-[0_0_0_2px_#ef4444]"
                      : "bg-white border-[#c2c6d5] hover:bg-[#fef2f2]/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#ef4444] text-white grid place-items-center text-sm">
                      <FiSlash />
                    </div>
                    <div>
                      <strong className="block text-xs font-extrabold text-[#191b23]">
                        Reject Return Request
                      </strong>
                      <span className="text-[11px] text-[#64748b]">
                        Inspection failed or customer dispute cancelled.
                      </span>
                    </div>
                  </div>
                  <FiCornerDownRight className="text-[#ef4444]" />
                </button>
              </div>
            </div>
          )}

          {/* Rejection Warning & Presets */}
          {targetStatus === "Rejected" && (
            <div className="grid gap-2">
              <div className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-xl text-xs text-[#991b1b] flex items-start gap-2.5">
                <FiAlertTriangle className="shrink-0 text-sm mt-0.5" />
                <div>
                  <strong className="block font-bold">Caution: Return Rejection</strong>
                  <span>
                    Rejecting this return declines the dispute and closes the return request. The customer will be informed of your reason.
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#475569] block mb-1.5">
                  Quick Rejection Reason Presets:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_REJECTION_REASONS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className="px-2.5 py-1 bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#334155] rounded-md text-[11px] font-semibold border border-[#cbd5e1] cursor-pointer transition-colors"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Admin Comment / Rejection Note */}
          {!isFinalized && (
            <div className="grid gap-1.5">
              <label className="text-xs font-extrabold text-[#191b23]">
                {targetStatus === "Rejected" ? (
                  <span>
                    Rejection Reason / Note <span className="text-[#ef4444]">*</span>
                  </span>
                ) : (
                  <span>
                    Admin Note / Comment <span className="text-[#737785] font-normal">(optional)</span>
                  </span>
                )}
              </label>
              <textarea
                value={adminComment}
                onChange={(e) => {
                  setAdminComment(e.target.value);
                  if (validationError) setValidationError("");
                }}
                rows={3}
                placeholder={
                  targetStatus === "Rejected"
                    ? "Explain why this return request is being rejected..."
                    : "Add any internal or customer-facing notes for this status change..."
                }
                className={`w-full p-2.5 border rounded-lg text-xs font-medium text-[#191b23] outline-none transition-colors ${
                  validationError
                    ? "border-[#ef4444] bg-[#fff5f5] focus:border-[#ef4444]"
                    : "border-[#c2c6d5] focus:border-[#0056c3]"
                }`}
              />
              {validationError && (
                <span className="text-xs text-[#ef4444] font-bold">{validationError}</span>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#ededf8] max-sm:flex-col-reverse">
            <button
              type="button"
              className="h-10 px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors max-sm:w-full"
              onClick={onClose}
              disabled={updating}
            >
              Cancel
            </button>

            {!isFinalized && (
              <button
                type="submit"
                disabled={updating}
                className={`h-10 px-5 rounded-lg border-0 text-white text-xs font-extrabold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 max-sm:w-full ${
                  targetStatus === "Rejected"
                    ? "bg-[#dc2626] hover:bg-[#b91c1c] shadow-[0_2px_8px_rgba(220,38,38,0.25)]"
                    : "bg-[#0056c3] hover:bg-[#004094] shadow-[0_2px_8px_rgba(0,86,195,0.25)]"
                }`}
              >
                {updating ? (
                  <span>Updating...</span>
                ) : targetStatus === "Rejected" ? (
                  <>
                    <FiSlash /> Confirm & Reject Return
                  </>
                ) : targetStatus === "Approved" ? (
                  <>
                    <FiCheckCircle /> Confirm Approval
                  </>
                ) : (
                  <>
                    <FiCheckCircle /> Update to {targetStatus}
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </motion.section>
    </motion.div>
  );
}
