import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiX } from "react-icons/fi";

/**
 * Universal MasterToast for all admin notification popups.
 * 
 * Features:
 * - Positioned at top-right side below the admin header (top: 80px, right: 24px)
 * - Auto-dismiss timer strictly set to 3 seconds (3000ms)
 * - Close button (X) on the right side for immediate dismissal
 * - Clean dark theme matching admin UI with Framer Motion animations
 * - Supports both object toasts ({ title, message }) and string messages
 */
export default function MasterToast({
  toast,
  message,
  onClose,
  duration = 3000,
}) {
  const content = toast || message;
  const [visible, setVisible] = useState(Boolean(content));

  useEffect(() => {
    if (content) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (typeof onClose === "function") onClose();
      }, duration);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [content, duration, onClose]);

  const handleClose = (e) => {
    e?.stopPropagation?.();
    setVisible(false);
    if (typeof onClose === "function") onClose();
  };

  const title = typeof content === "object" ? content?.title : null;
  const text =
    typeof content === "object"
      ? content?.message || content?.text
      : typeof content === "string"
      ? content
      : null;

  return (
    <AnimatePresence>
      {visible && content && (
        <motion.div
          className="fixed top-[80px] right-6 max-sm:top-[74px] max-sm:right-3.5 z-[9999] min-w-[270px] max-w-[420px] p-[12px_14px] rounded-[10px] bg-[#191b23] text-white shadow-[0_14px_36px_rgba(25,27,35,0.32)] border border-[#2b303b] flex items-center gap-3 text-[11.5px] font-bold font-['Manrope',system-ui,sans-serif]"
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.97 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          {/* Checkmark Icon */}
          <div className="w-5 h-5 rounded-full bg-white/10 text-white grid place-items-center shrink-0">
            <FiCheck size={13} strokeWidth={2.8} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pr-1">
            {title ? (
              <>
                <div className="font-extrabold text-[12px] text-white leading-tight">
                  {title}
                </div>
                {text && (
                  <div className="text-[11px] text-white/80 font-medium leading-tight mt-0.5">
                    {text}
                  </div>
                )}
              </>
            ) : (
              <div className="text-[12px] font-semibold text-white leading-tight">
                {text}
              </div>
            )}
          </div>

          {/* Close Option */}
          <button
            type="button"
            onClick={handleClose}
            className="text-white/60 hover:text-white p-1 -mr-1 rounded-md transition-colors cursor-pointer shrink-0 border-0 bg-transparent flex items-center justify-center"
            title="Close notification"
            aria-label="Close notification"
          >
            <FiX size={15} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
