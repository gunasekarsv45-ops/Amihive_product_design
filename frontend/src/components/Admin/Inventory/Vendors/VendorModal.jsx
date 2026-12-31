import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck } from "react-icons/fi";

const PAYMENT_TERMS_OPTIONS = ["IMMEDIATE", "NET_15", "NET_30", "NET_60"];

export default function VendorModal({ vendor, onClose, onSave, isPage = false, headerExtra = null }) {
  const isEdit = Boolean(vendor?.id);

  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    gstNumber: "",
    paymentTerms: "NET_30",
    status: "ACTIVE",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (vendor) {
      setFormData({
        name: vendor.name || "",
        contactPerson: vendor.contactPerson || "",
        email: vendor.email || "",
        phone: vendor.phone || "",
        address: vendor.address || "",
        city: vendor.city || "",
        state: vendor.state || "",
        pincode: vendor.pincode || "",
        gstNumber: vendor.gstNumber || "",
        paymentTerms: vendor.paymentTerms || "NET_30",
        status: vendor.status || "ACTIVE",
        notes: vendor.notes || "",
      });
    }
  }, [vendor]);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Company name is required";
    if (!formData.contactPerson.trim()) errs.contactPerson = "Contact person is required";
    if (!formData.email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Valid email is required";
    }
    if (!formData.phone.trim()) {
      errs.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone.trim().replace(/\D/g, ""))) {
      errs.phone = "Phone must be a valid 10-digit number";
    }
    if (formData.gstNumber.trim() && formData.gstNumber.trim().length !== 15) {
      errs.gstNumber = "GSTIN must be 15 characters";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    onSave(formData)
      .then(() => onClose())
      .catch(() => {})
      .finally(() => setSaving(false));
  };

  const formBody = (
    <>
      <header className="px-6 py-4 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc]">
        <div>
          <h2 className="m-0 text-base font-extrabold text-[#11131b]">
            {isEdit ? "Edit Vendor" : "Add New Vendor"}
          </h2>
          <p className="m-0 text-xs text-[#64748b] mt-0.5">
            {isEdit
              ? `Update vendor details for ${vendor?.vendorCode || vendor?.name}`
              : "Create a verified vendor for purchase orders and inventory delivery."}
          </p>
        </div>
        <button
          type="button"
          className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] flex items-center justify-center cursor-pointer transition-colors"
          onClick={onClose}
          title="Close"
          aria-label="Close"
        >
          <FiX size={16} />
        </button>
      </header>

      <div className="p-6 space-y-4">
        {/* Company Name & Contact Person */}
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Apex Timepieces Ltd"
              className={`w-full h-[38px] px-3 text-xs rounded-lg border bg-white outline-none font-medium focus:border-[#0056c3] ${
                errors.name ? "border-red-500" : "border-[#c2c6d5]"
              }`}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {errors.name && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.name}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Contact Person <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              className={`w-full h-[38px] px-3 text-xs rounded-lg border bg-white outline-none font-medium focus:border-[#0056c3] ${
                errors.contactPerson ? "border-red-500" : "border-[#c2c6d5]"
              }`}
              value={formData.contactPerson}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
            />
            {errors.contactPerson && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.contactPerson}
              </span>
            )}
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              placeholder="vendor@company.com"
              className={`w-full h-[38px] px-3 text-xs rounded-lg border bg-white outline-none font-medium focus:border-[#0056c3] ${
                errors.email ? "border-red-500" : "border-[#c2c6d5]"
              }`}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {errors.email && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.email}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              placeholder="10-digit mobile number"
              className={`w-full h-[38px] px-3 text-xs rounded-lg border bg-white outline-none font-medium focus:border-[#0056c3] ${
                errors.phone ? "border-red-500" : "border-[#c2c6d5]"
              }`}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            {errors.phone && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.phone}
              </span>
            )}
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-bold text-[#191b23] mb-1">Street Address</label>
          <input
            type="text"
            placeholder="Plot / Street / Area"
            className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3]"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        {/* City, State, Pincode */}
        <div className="grid grid-cols-3 gap-3 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">City</label>
            <input
              type="text"
              placeholder="City"
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3]"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">State</label>
            <input
              type="text"
              placeholder="State"
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3]"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">Pincode</label>
            <input
              type="text"
              placeholder="6-digit Pincode"
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3]"
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
            />
          </div>
        </div>

        {/* GST & Payment Terms */}
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">GSTIN</label>
            <input
              type="text"
              maxLength={15}
              placeholder="15-character GST number"
              className={`w-full h-[38px] px-3 text-xs rounded-lg border bg-white outline-none font-medium uppercase focus:border-[#0056c3] ${
                errors.gstNumber ? "border-red-500" : "border-[#c2c6d5]"
              }`}
              value={formData.gstNumber}
              onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
            />
            {errors.gstNumber && (
              <span className="text-[10.5px] text-red-500 font-bold block mt-1">
                {errors.gstNumber}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">Payment Terms</label>
            <select
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3] cursor-pointer"
              value={formData.paymentTerms}
              onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
            >
              {PAYMENT_TERMS_OPTIONS.map((term) => (
                <option key={term} value={term}>
                  {term.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status & Notes */}
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">Status</label>
            <select
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium text-[#191b23] focus:border-[#0056c3] cursor-pointer"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#191b23] mb-1">Notes</label>
            <input
              type="text"
              placeholder="Internal notes (optional)"
              className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#c2c6d5] bg-white outline-none font-medium focus:border-[#0056c3]"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </div>

        <footer className="pt-3 border-t border-[#ededf8] flex items-center justify-end gap-2.5">
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] transition-colors cursor-pointer"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] px-5 rounded-lg border border-[rgb(253,102,29)] bg-[rgb(253,102,29)] text-xs font-bold text-white hover:bg-[rgb(230,90,24)] hover:border-[rgb(230,90,24)] transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60 shadow-sm"
            disabled={saving}
          >
            <FiCheck /> {saving ? "Saving..." : isEdit ? "Update Vendor" : "Create Vendor"}
          </button>
        </footer>
      </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-3xl mx-auto">
          {headerExtra && <div className="flex justify-end mb-4">{headerExtra}</div>}
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] overflow-hidden"
            onSubmit={handleSubmit}
          >
            {formBody}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="w-[620px] max-w-[95vw] bg-white rounded-2xl shadow-[0_24px_48px_rgba(25,27,35,0.2)] border border-[#ededf8] overflow-hidden my-auto"
        initial={{ scale: 0.95, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 16 }}
        transition={{ duration: 0.2 }}
      >
        <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto">
          {formBody}
        </form>
      </motion.div>
    </motion.div>
  );
}
