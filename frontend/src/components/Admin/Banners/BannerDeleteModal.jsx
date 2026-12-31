import React from "react";
import { motion } from "framer-motion";
import { FiAlertCircle, FiAlertTriangle } from "react-icons/fi";

export default function BannerDeleteModal({
  banner,
  onClose,
  onConfirm,
  updating = false,
}) {
  if (!banner) return null;

  const bannerName =
    banner.placement ||
    banner.title ||
    banner.name ||
    banner.id ||
    "Banner";

  return (
    <div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border font-['Manrope',system-ui,sans-serif]"
      onClick={() => !updating && onClose()}
    >
      <motion.div
        className="w-[min(440px,100%)] p-6 text-center rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] border border-[#dfe4ef] box-border m-auto"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-[52px] h-[52px] rounded-full bg-[#ffe8e9] text-[#e5484d] grid place-items-center text-2xl mx-auto mb-4">
          <FiAlertCircle />
        </div>
        <h3 className="text-[18px] font-extrabold text-[#10172f] m-0 mb-2">
          Delete Caution
        </h3>
        <p className="text-[13px] text-[#47516b] m-0 mb-3 leading-relaxed">
          Are you sure you want to permanently delete{" "}
          <strong className="text-[#10172f] font-bold">{bannerName}</strong>?
        </p>
        <div className="bg-[#fff8f2] border border-[#fbd8be] rounded-lg p-2.5 mb-5 text-left flex items-start gap-2">
          <FiAlertTriangle className="text-[#e25510] text-sm shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-[#7a3209] m-0 leading-normal font-medium">
            <strong>Caution:</strong> Deleting this banner immediately unpublishes it from the live storefront. This action cannot be reversed.
          </p>
        </div>
        <div className="flex gap-2.5 justify-center">
          <button
            type="button"
            disabled={updating}
            className="flex-1 h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] transition-colors disabled:opacity-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={updating}
            className="flex-1 h-9 px-3.5 rounded-lg border-0 bg-[#e5484d] text-white text-[12px] font-extrabold cursor-pointer hover:bg-[#c93b40] shadow-[0_4px_10px_rgba(229,72,77,0.25)] flex items-center justify-center transition-colors disabled:opacity-60"
            onClick={onConfirm}
          >
            {updating ? "Deleting..." : "Confirm Delete"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
