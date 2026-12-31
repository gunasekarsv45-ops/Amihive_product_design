import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";

const CONFETTI_PIECES = [
  // Left burst
  { x: -140, y: -70,  rot: -45,  scale: 1,   color: "#C7A66A", delay: 0.1,  shape: "rect",     w: 12, h: 6 },
  { x: -110, y: -110, rot: -90,  scale: 1.2,  color: "#34745F", delay: 0.14, shape: "rect",     w: 10, h: 5 },
  { x: -150, y: -20,  rot:  35,  scale: 0.9,  color: "#123B3A", delay: 0.08, shape: "circle",   w: 8,  h: 8 },
  { x: -90,  y: -130, rot: -120, scale: 1.1,  color: "#C95F50", delay: 0.18, shape: "rect",     w: 14, h: 6 },
  { x: -160, y:  30,  rot:  75,  scale: 0.8,  color: "#E5C283", delay: 0.2,  shape: "rect",     w: 8,  h: 4 },
  { x: -80,  y: -70,  rot:  15,  scale: 0.9,  color: "#34745F", delay: 0.12, shape: "streamer", w: 16, h: 4 },
  { x: -120, y:  50,  rot: -30,  scale: 1,    color: "#C7A66A", delay: 0.22, shape: "circle",   w: 7,  h: 7 },
  { x: -60,  y: -120, rot: -60,  scale: 0.8,  color: "#123B3A", delay: 0.16, shape: "rect",     w: 11, h: 5 },
  // Right burst
  { x:  140, y: -70,  rot:  45,  scale: 1,   color: "#C7A66A", delay: 0.1,  shape: "rect",     w: 12, h: 6 },
  { x:  110, y: -110, rot:  90,  scale: 1.2,  color: "#34745F", delay: 0.14, shape: "rect",     w: 10, h: 5 },
  { x:  150, y: -20,  rot: -35,  scale: 0.9,  color: "#123B3A", delay: 0.08, shape: "circle",   w: 8,  h: 8 },
  { x:  90,  y: -130, rot:  120, scale: 1.1,  color: "#C95F50", delay: 0.18, shape: "rect",     w: 14, h: 6 },
  { x:  160, y:  30,  rot: -75,  scale: 0.8,  color: "#E5C283", delay: 0.2,  shape: "rect",     w: 8,  h: 4 },
  { x:  80,  y: -70,  rot: -15,  scale: 0.9,  color: "#34745F", delay: 0.12, shape: "streamer", w: 16, h: 4 },
  { x:  120, y:  50,  rot:  30,  scale: 1,    color: "#C7A66A", delay: 0.22, shape: "circle",   w: 7,  h: 7 },
  { x:  60,  y: -120, rot:  60,  scale: 0.8,  color: "#123B3A", delay: 0.16, shape: "rect",     w: 11, h: 5 },
];

export default function CheckoutStepSuccess({ closeFlow, amounts }) {
  const navigate = useNavigate();
  const { placedOrder, paymentResult } = useCheckoutFlow();

  const handleViewOrderDetails = () => { closeFlow(); navigate("/profile?tab=orders"); };
  const handleContinueShopping = () => { closeFlow(); navigate("/home"); };

  const orderNumber   = placedOrder?.orderNumber || (placedOrder?.orderId ? `AMH-${placedOrder.orderId}` : (placedOrder?.id ? `AMH-${placedOrder.id}` : ""));
  const totalAmount   = placedOrder?.totalAmount ?? paymentResult?.amount ?? amounts?.total ?? 0;
  const rawEta        = placedOrder?.estimatedDelivery;
  const formattedEta  = (() => {
    if (!rawEta) return "In 2-3 business days";
    try {
      const dt = new Date(rawEta);
      if (isNaN(dt.getTime())) return String(rawEta);
      return dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    } catch { return String(rawEta); }
  })();
  const paymentStatus = paymentResult?.status || placedOrder?.paymentStatus || "PENDING";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col h-full bg-white overflow-y-auto"
    >
      <div className="flex-1 p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-5">
        {/* Animated Checkmark */}
        <motion.div
          initial={{ y: 90, scale: 1.15 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center my-1"
        >
          {/* Confetti */}
          {CONFETTI_PIECES.map((piece, i) => (
            <motion.div
              key={i}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0, rotate: 0 }}
              animate={{
                x: piece.x,
                y: [0, piece.y - 20, piece.y],
                opacity: [0, 1, 1, 0],
                scale: [0, piece.scale, piece.scale, 0.7],
                rotate: [0, piece.rot * 1.5, piece.rot * 2],
              }}
              transition={{ duration: 1.4, delay: 0.45 + piece.delay, ease: [0.2, 0.8, 0.2, 1] }}
              style={{
                backgroundColor: piece.color,
                width: piece.w,
                height: piece.h,
                borderRadius: piece.shape === "circle" ? "9999px" : piece.shape === "streamer" ? "2px" : "1px",
              }}
              className="absolute pointer-events-none shadow-xs z-20"
            />
          ))}

          {/* Ripple Wave */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.8], opacity: [0.6, 0] }}
            transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
            className="absolute w-16 h-16 rounded-full bg-[#34745F]/30 pointer-events-none"
          />

          {/* Check circle */}
          <div className="relative w-16 h-16 rounded-full bg-[#E2F0EA] text-[#34745F] flex items-center justify-center mx-auto shadow-md z-10">
            <svg className="w-8 h-8 text-[#34745F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-1"
        >
          <span className="text-[11px] font-bold text-[#34745F] uppercase tracking-wider block">
            ORDER CONFIRMED — #{orderNumber}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#171B1B]">Order Placed Successfully!</h2>
          <p className="text-xs text-[#707776] max-w-sm mx-auto leading-relaxed pt-1">
            Your timepieces are being prepared at the AMIHIVE Horology Atelier. You will receive updates on your registered contact details.
          </p>
        </motion.div>

        {/* Order Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm bg-[#F8F9F8] rounded-2xl p-4 space-y-2 border border-gray-100 text-xs text-left"
        >
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Total Amount</span>
            <span className="font-bold text-[#171B1B] font-mono">₹{Number(totalAmount).toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Payment Status</span>
            <span className="font-semibold text-[#123B3A]">{paymentStatus}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Estimated Delivery</span>
            <span className="font-semibold text-[#171B1B]">{formattedEta}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Order ID</span>
            <span className="font-mono text-[#171B1B] font-medium">{orderNumber}</span>
          </div>
        </motion.div>

        {/* Order Status Tracking */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm bg-[#F8F9F8] rounded-2xl p-4 border border-gray-100"
        >
          <div className="flex items-start justify-between relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-[#34745F] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                <FiCheck className="text-xs stroke-[3]" />
              </div>
              <span className="text-[11px] font-bold text-[#171B1B] mt-2 leading-tight">Order Logged</span>
              <span className="text-[10px] text-[#34745F] font-semibold mt-0.5">Just now</span>
            </div>
            <div className="h-[2px] w-8 sm:w-12 bg-[#34745F] mt-3.5" />
            {/* Step 2 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-[#123B3A] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#DDE9E4]">
                2
              </div>
              <span className="text-[11px] font-bold text-[#171B1B] mt-2 leading-tight">Atelier Inspection</span>
              <span className="text-[10px] text-[#C7A66A] font-semibold mt-0.5">In progress</span>
            </div>
            <div className="h-[2px] w-8 sm:w-12 bg-gray-200 mt-3.5" />
            {/* Step 3 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs font-bold">
                3
              </div>
              <span className="text-[11px] font-semibold text-gray-600 mt-2 leading-tight">Out for Delivery</span>
              <span className="text-[10px] text-[#707776] mt-0.5">{formattedEta}</span>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm flex items-center gap-2.5 pt-2"
        >
          <button
            type="button"
            onClick={handleViewOrderDetails}
            className="flex-1 h-11 px-2 rounded-xl bg-[#123B3A] text-white text-xs font-bold hover:bg-[#0D2D2C] cursor-pointer shadow-md transition-colors text-center flex items-center justify-center whitespace-nowrap"
          >
            View Order Details
          </button>
          <button
            type="button"
            onClick={handleContinueShopping}
            className="flex-1 h-11 px-2 rounded-xl bg-white border border-gray-200 text-[#123B3A] text-xs font-bold hover:bg-gray-50 cursor-pointer transition-colors text-center flex items-center justify-center whitespace-nowrap"
          >
            Continue Shopping
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
