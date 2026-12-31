import React from "react";
import { motion } from "framer-motion";
import { FiX, FiMail, FiPhone, FiMapPin, FiCalendar, FiClock, FiFileText, FiTag } from "react-icons/fi";
import { formatVendorDate } from "../../../../services/Admin/adminVendorService";

export default function VendorDrawer({ vendor, onClose, onEdit }) {
  if (!vendor) return null;

  return (
    <motion.aside
      className="fixed inset-y-0 right-0 z-50 w-[420px] max-w-[90vw] bg-white shadow-2xl border-l border-[#ededf8] flex flex-col font-['Manrope',system-ui,sans-serif]"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
    >
      {/* Header */}
      <header className="p-5 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc]">
        <div>
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#0056c3] bg-[#e7efff] px-2 py-0.5 rounded-full mb-1">
            {vendor.vendorCode || `VND-${String(vendor.id).padStart(3, "0")}`}
          </span>
          <h3 className="m-0 text-base font-extrabold text-[#11131b] leading-tight">
            {vendor.name}
          </h3>
          <p className="m-0 text-xs text-[#64748b] mt-0.5 font-medium">
            Contact: {vendor.contactPerson}
          </p>
        </div>
        <button
          type="button"
          className="w-8 h-8 rounded-lg border-0 bg-transparent text-[#64748b] hover:bg-[#edf0f5] hover:text-[#191b23] flex items-center justify-center cursor-pointer transition-colors"
          onClick={onClose}
        >
          <FiX size={18} />
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Status & Terms Summary Card */}
        <div className="p-4 rounded-xl border border-[#ededf8] bg-[#faf8ff] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748b] font-medium">Status</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                vendor.status === "ACTIVE"
                  ? "bg-[#ddf7e4] text-[#159a43]"
                  : "bg-[#ffe2df] text-[#b12626]"
              }`}
            >
              <i className="w-1.5 h-1.5 rounded-full bg-current" />
              {vendor.status || "ACTIVE"}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748b] font-medium">Payment Terms</span>
            <span className="font-extrabold text-[#11131b]">
              {(vendor.paymentTerms || "NET_30").replace("_", " ")}
            </span>
          </div>

          {vendor.gstNumber && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748b] font-medium">GSTIN</span>
              <span className="font-extrabold font-mono text-[#11131b]">{vendor.gstNumber}</span>
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider mb-2.5">
            Communication & Address
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2.5 text-[#424753]">
              <FiMail className="text-[#0056c3] shrink-0" />
              <span className="font-medium select-all">{vendor.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#424753]">
              <FiPhone className="text-[#0056c3] shrink-0" />
              <span className="font-medium select-all">{vendor.phone}</span>
            </div>
            {(vendor.address || vendor.city || vendor.state) && (
              <div className="flex items-start gap-2.5 text-[#424753] pt-1">
                <FiMapPin className="text-[#0056c3] shrink-0 mt-0.5" />
                <span className="font-medium">
                  {[vendor.address, vendor.city, vendor.state, vendor.pincode]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        {vendor.notes && (
          <div>
            <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1.5">
              Notes
            </h4>
            <p className="text-xs text-[#424753] bg-[#f8f9fc] p-3 rounded-lg border border-[#ededf8] font-medium m-0 leading-relaxed">
              {vendor.notes}
            </p>
          </div>
        )}

        {/* Metadata */}
        <div className="pt-3 border-t border-[#ededf8] space-y-1.5 text-[11px] text-[#64748b]">
          <div className="flex items-center justify-between">
            <span>Created At</span>
            <span>{formatVendorDate(vendor.createdAt)}</span>
          </div>
          {vendor.updatedAt && (
            <div className="flex items-center justify-between">
              <span>Last Updated</span>
              <span>{formatVendorDate(vendor.updatedAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="p-4 border-t border-[#ededf8] bg-[#f8f9fc] flex items-center justify-end gap-2">
        <button
          type="button"
          className="h-[36px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#ededf8] transition-colors cursor-pointer"
          onClick={onClose}
        >
          Close
        </button>
        <button
          type="button"
          className="h-[36px] px-4 rounded-lg border border-[#0056c3] bg-[#0056c3] text-xs font-bold text-white hover:bg-[#0047a5] transition-colors cursor-pointer"
          onClick={() => {
            onClose();
            onEdit(vendor);
          }}
        >
          Edit Vendor
        </button>
      </footer>
    </motion.aside>
  );
}
