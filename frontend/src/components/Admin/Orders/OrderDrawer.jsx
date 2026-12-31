import React from "react";
import { motion } from "framer-motion";
import { FiX, FiPrinter, FiTruck } from "react-icons/fi";

const TIMELINE_STEPS = [
  "Pending",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export default function OrderDrawer({ order, onClose, onUpdateStatus, onUpdatePayment }) {
  if (!order) return null;

  const currentIndex = TIMELINE_STEPS.indexOf(order.status);
  const isCancelled = order.status === "Cancelled";

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[99]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.aside
        className="absolute right-0 top-0 h-full w-[min(540px,100%)] bg-white p-6 overflow-y-auto shadow-[-8px_0_32px_rgba(0,0,0,0.15)] max-sm:w-full max-sm:p-4"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-4 border-b border-[#ededf8]">
          <div>
            <small className="text-[#191b23] font-extrabold text-[11.5px] tracking-[0.04em]">
              ORDER DETAILS
            </small>
            <h2 className="m-0 text-2xl font-medium text-[#424753]">
              {order.id}
            </h2>
          </div>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#191b23] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4.5">
          <div className="border border-[#ededf8] rounded-[10px] p-3.5 bg-[#f3f3fe]">
            <span className="text-xs text-[#191b23] font-extrabold block">
              Customer
            </span>
            <strong className="block mt-1 text-[13px] font-medium text-[#424753]">
              {order.customer}
            </strong>
          </div>
          <div className="border border-[#ededf8] rounded-[10px] p-3.5 bg-[#f3f3fe]">
            <span className="text-xs text-[#191b23] font-extrabold block">
              Order Total
            </span>
            <strong className="block mt-1 text-[13px] font-medium text-[#424753]">
              {order.total}
            </strong>
          </div>
          <div className="border border-[#ededf8] rounded-[10px] p-3.5 bg-[#f3f3fe]">
            <span className="text-xs text-[#191b23] font-extrabold block">
              Payment
            </span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-[13px] font-medium text-[#424753]">
                {order.payment}
              </strong>
              {order.payment !== "Paid" && onUpdatePayment && (
                <button
                  type="button"
                  onClick={() => onUpdatePayment(order)}
                  className="text-[10px] font-bold text-[#0b6b1d] bg-[#e6f6ec] hover:bg-[#c9f0d5] border border-[#a3e2b5] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                  title="Update payment status"
                >
                  Mark Paid
                </button>
              )}
            </div>
          </div>
          <div className="border border-[#ededf8] rounded-[10px] p-3.5 bg-[#f3f3fe]">
            <span className="text-xs text-[#191b23] font-extrabold block">
              Fulfillment
            </span>
            <strong className="block mt-1 text-[13px] font-medium text-[#424753]">
              {order.status}
            </strong>
          </div>
        </div>

        <div className="mt-[22px]">
          <h3 className="text-[14.5px] font-extrabold text-[#191b23] m-0 mb-3">
            Customer & Shipping
          </h3>
          <div className="border border-[#ededf8] rounded-[10px] p-3.5 bg-[#f3f3fe]">
            <span className="text-xs text-[#191b23] font-extrabold block">
              Email
            </span>
            <strong className="block mt-1 text-[13px] font-medium text-[#424753]">
              {order.email}
            </strong>
            <br />
            <span className="text-xs text-[#191b23] font-extrabold block mt-2">
              Shipping Address
            </span>
            <strong className="block mt-1 text-[13px] font-medium text-[#424753]">
              {order.address || "No address provided"}
            </strong>
          </div>
        </div>

        <div className="mt-[22px]">
          <h3 className="text-[14.5px] font-extrabold text-[#191b23] m-0 mb-3">
            Products
          </h3>
          {Array.isArray(order.lineItems) && order.lineItems.length > 0 ? (
            order.lineItems.map((item, idx) => (
              <div
                key={item.id || item.productId || idx}
                className="grid grid-cols-[48px_1fr_auto] gap-3 items-center py-3 border-b border-[#ededf8]"
              >
                <div className="w-12 h-12 rounded-full bg-[#ededf8] grid place-items-center text-[#0056c3] font-extrabold text-[13px]">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div>
                  <strong className="block text-[13px] font-medium text-[#424753]">
                    {item.name || item.title || `Item #${idx + 1}`}
                  </strong>
                  <small className="block text-[11px] text-[#191b23] font-extrabold mt-0.5">
                    Qty: {item.qty || item.quantity || 1}
                  </small>
                </div>
                <strong className="text-[13px] font-extrabold text-[#191b23]">
                  ₹{Number(item.price || 0).toLocaleString("en-IN")}
                </strong>
              </div>
            ))
          ) : (
            <div className="py-4 text-center text-xs text-[#737785]">
              {order.items || "No line items available"}
            </div>
          )}
        </div>

        <div className="mt-[22px]">
          <h3 className="text-[14.5px] font-extrabold text-[#191b23] m-0 mb-3">
            Order Timeline
          </h3>
          <div className="grid gap-3.5 mt-3">
            {isCancelled ? (
              <>
                <div className="grid grid-cols-[20px_1fr] gap-3 relative">
                  <div className="w-3 h-3 rounded-full mt-1 relative bg-[#149047] after:content-[''] after:absolute after:left-[5px] after:top-[13px] after:w-[2px] after:h-8 after:bg-[#e7e7f3]" />
                  <div>
                    <strong className="block text-[12.5px] font-medium text-[#424753]">
                      Order placed
                    </strong>
                    <small className="text-[11px] text-[#191b23] font-extrabold">
                      {order.date || "Recorded date"}
                    </small>
                  </div>
                </div>
                <div className="grid grid-cols-[20px_1fr] gap-3 relative">
                  <div className="w-3 h-3 rounded-full mt-1 relative bg-[#fd661d] ring-4 ring-[#fd661d]/12" />
                  <div>
                    <strong className="block text-[12.5px] font-medium text-[#424753]">
                      Cancelled
                    </strong>
                    <small className="text-[11px] text-[#191b23] font-extrabold">
                      Order fulfilment stopped
                    </small>
                  </div>
                </div>
              </>
            ) : (
              TIMELINE_STEPS.map((step, i) => {
                const isDone = i < currentIndex;
                const isCurr = i === currentIndex;
                const isLast = i === TIMELINE_STEPS.length - 1;
                const dotClass = isDone
                  ? "bg-[#149047]"
                  : isCurr
                  ? "bg-[#fd661d] ring-4 ring-[#fd661d]/12"
                  : "bg-[#cbd0dc]";

                return (
                  <div className="grid grid-cols-[20px_1fr] gap-3 relative" key={step}>
                    <div
                      className={`w-3 h-3 rounded-full mt-1 relative ${dotClass} ${
                        !isLast
                          ? "after:content-[''] after:absolute after:left-[5px] after:top-[13px] after:w-[2px] after:h-8 after:bg-[#e7e7f3]"
                          : ""
                      }`}
                    />
                    <div>
                      <strong className="block text-[12.5px] font-medium text-[#424753]">
                        {step}
                      </strong>
                      <small className="text-[11px] text-[#191b23] font-extrabold">
                        {isDone
                          ? "Completed"
                          : isCurr
                          ? "Current status"
                          : "Pending"}
                      </small>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex gap-2.5 sticky bottom-0 bg-white pt-4 mt-6">
          <button
            type="button"
            className="flex-1 h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
          >
            <FiPrinter /> Print Invoice
          </button>
          <button
            type="button"
            className="flex-1 h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            onClick={() => onUpdateStatus(order)}
          >
            <FiTruck /> Update Status
          </button>
        </div>
      </motion.aside>
    </motion.div>
  );
}
