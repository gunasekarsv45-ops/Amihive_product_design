import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle, FiLogOut, FiX } from 'react-icons/fi';

/**
 * Luxury Confirmation Modal for Account Logout
 */
export default function LogoutCautionModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0D2D2C]/60 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-neutral-200/80 overflow-hidden z-10 text-neutral-800"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          {/* Subtle top crimson warning bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-amber-500 to-red-600" />

          {/* Close button (Checkout Style) */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer z-20"
            aria-label="Close modal"
          >
            <FiX className="text-base" />
          </button>

          <div className="p-6 sm:p-7">
            {/* Top Layout: Left Side (Logo & Caution Badge) | Right Side (Sign out title & info) */}
            <div className="flex flex-row items-start gap-3 sm:gap-4">
              {/* Left Column: Caution Logo & Badge */}
              <div className="flex flex-col items-center shrink-0">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center text-xl sm:text-2xl shadow-xs">
                  <FiAlertTriangle className="stroke-[2.2]" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-600 px-2 py-0.5 rounded-full bg-red-50 inline-block mt-1.5 border border-red-100">
                  Caution
                </span>
              </div>

              {/* Right Column: Title and Details */}
              <div className="flex-1 min-w-0 text-left pt-0.5">
                <h3
                  id="logout-dialog-title"
                  className="text-base sm:text-xl font-bold text-neutral-900 tracking-tight leading-snug"
                >
                  Sign out of your account?
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 mt-1 sm:mt-1.5 leading-relaxed">
                  Are you sure you want to log out? You will need to sign in again to view your order manifests, saved pieces, and vault certificates.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl border border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onConfirm}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-red-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FiLogOut className="text-sm" />
                <span>Yes, Logout</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
