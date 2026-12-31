import React from "react";
import { FiX, FiDownload, FiRotateCcw, FiZap } from "react-icons/fi";
import StatusPill from "./StatusPill";

export default function PaymentDetails({
  payment,
  onClose,
  onRefund,
  onRetry,
  isModal = false,
}) {
  if (!payment) return null;

  const content = (
    <>
      <div className="flex items-center justify-between gap-2.5 mb-3.5">
        <h3 className="m-0 text-[15px] font-extrabold text-[#191b23]">Payment Details</h3>
        <button
          className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
          type="button"
          onClick={onClose}
        >
          <FiX />
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between gap-2.5">
          <div>
            <strong className="text-base text-[#191b23] font-medium">
              {payment.id}
            </strong>
            <div className="text-[#424753] text-xs mt-0.5">
              {payment.orderId} · {payment.customer}
            </div>
          </div>
          <StatusPill status={payment.status} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
          <span className="block text-[#424753] text-[10.5px]">Amount</span>
          <strong className="block mt-[3px] text-base font-bold text-[#0056c3]">
            ₹{payment.amount.toLocaleString("en-IN")}
          </strong>
        </div>
        <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
          <span className="block text-[#424753] text-[10.5px]">Gateway</span>
          <strong className="block mt-[3px] text-[12.5px] font-bold text-[#191b23]">{payment.gateway}</strong>
        </div>
        <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
          <span className="block text-[#424753] text-[10.5px]">Method</span>
          <strong className="block mt-[3px] text-[12.5px] font-bold text-[#191b23]">{payment.method}</strong>
        </div>
        <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
          <span className="block text-[#424753] text-[10.5px]">Reference</span>
          <strong className="block mt-[3px] text-[12.5px] font-bold text-[#191b23]">{payment.reference}</strong>
        </div>
        <div className="col-span-2 p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
          <span className="block text-[#424753] text-[10.5px]">Date & Time</span>
          <strong className="block mt-[3px] text-[12.5px] font-bold text-[#191b23]">
            {payment.date} {payment.time}
          </strong>
        </div>
      </div>

      <div className="pt-3.5 border-t border-[#ededf8]">
        <h4 className="m-0 mb-2.5 text-[13px] font-extrabold text-[#191b23]">
          Transaction Timeline
        </h4>
        <div className="grid gap-2.5">
          <div className="flex gap-2.5 items-start">
            <span className="w-[18px] h-[18px] rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center text-[11px] font-extrabold shrink-0">
              ✓
            </span>
            <div>
              <strong className="text-xs block text-[#191b23]">
                Payment Initiated
              </strong>
              <span className="text-[11px] text-[#424753]">
                {payment.createdAt
                  ? new Date(payment.createdAt).toLocaleString("en-GB")
                  : `${payment.date} · ${payment.time}`}
              </span>
            </div>
          </div>

          <div className="flex gap-2.5 items-start">
            <span className="w-[18px] h-[18px] rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center text-[11px] font-extrabold shrink-0">
              ✓
            </span>
            <div>
              <strong className="text-xs block text-[#191b23]">
                Gateway Response Received
              </strong>
              <span className="text-[11px] text-[#424753]">
                {payment.gateway} · Ref: {payment.reference}
              </span>
            </div>
          </div>

          {payment.paidAt ? (
            <div className="flex gap-2.5 items-start">
              <span className="w-[18px] h-[18px] rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center text-[11px] font-extrabold shrink-0">
                ✓
              </span>
              <div>
                <strong className="text-xs block text-[#138a42]">
                  Payment Completed (Success)
                </strong>
                <span className="text-[11px] text-[#424753]">
                  {new Date(payment.paidAt).toLocaleString("en-GB")}
                </span>
              </div>
            </div>
          ) : (
            payment.status === "Success" && (
              <div className="flex gap-2.5 items-start">
                <span className="w-[18px] h-[18px] rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center text-[11px] font-extrabold shrink-0">
                  ✓
                </span>
                <div>
                  <strong className="text-xs block text-[#138a42]">
                    Payment Completed
                  </strong>
                  <span className="text-[11px] text-[#424753]">
                    Ref: {payment.reference}
                  </span>
                </div>
              </div>
            )
          )}

          {payment.status === "Failed" && (
            <div className="flex gap-2.5 items-start">
              <span className="w-[18px] h-[18px] rounded-full bg-[#fde8e8] text-[#e02424] grid place-items-center text-[11px] font-extrabold shrink-0">
                ✕
              </span>
              <div>
                <strong className="text-xs block text-[#e02424]">
                  Payment Failed
                </strong>
                <span className="text-[11px] text-[#e02424]">
                  {payment.failureReason || "Transaction declined by gateway or bank"}
                </span>
              </div>
            </div>
          )}

          {payment.refundedAt && (
            <div className="flex gap-2.5 items-start">
              <span className="w-[18px] h-[18px] rounded-full bg-[#f3e8ff] text-[#7e22ce] grid place-items-center text-[11px] font-extrabold shrink-0">
                ↺
              </span>
              <div>
                <strong className="text-xs block text-[#7e22ce]">
                  Refund Processed (₹
                  {payment.refundAmount
                    ? Number(payment.refundAmount).toLocaleString("en-IN")
                    : Number(payment.amount).toLocaleString("en-IN")}
                  )
                </strong>
                <span className="text-[11px] text-[#424753]">
                  {new Date(payment.refundedAt).toLocaleString("en-GB")}
                  {payment.refundReason && ` · ${payment.refundReason}`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-5 flex-wrap">
        <button
          className="flex-1 justify-center h-[42px] rounded-[10px] px-[18px] inline-flex items-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
          type="button"
        >
          <FiDownload /> Receipt
        </button>
        {payment.status === "Success" && (
          <button
            className="flex-1 justify-center h-[42px] rounded-[10px] px-[18px] inline-flex items-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#d32f2f] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#ffe2df] hover:border-[#d32f2f] hover:text-[#b12626]"
            type="button"
            onClick={() => onRefund(payment)}
          >
            <FiRotateCcw /> Issue Refund
          </button>
        )}
        {payment.status === "Failed" && (
          <button
            className="flex-1 justify-center h-[42px] rounded-[10px] px-[18px] inline-flex items-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={() => onRetry(payment)}
          >
            <FiZap /> Retry
          </button>
        )}
      </div>
    </>
  );

  if (isModal) {
    return content;
  }

  return (
    <aside className="p-[18px] bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
      {content}
    </aside>
  );
}
