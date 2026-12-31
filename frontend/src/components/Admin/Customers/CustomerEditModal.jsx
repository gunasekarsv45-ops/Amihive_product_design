import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { MODAL_SEGMENT_OPTIONS, MODAL_STATUS_OPTIONS } from "./CustomersShared";

export default function CustomerEditModal({ customer, onClose, onSave, isPage = false }) {
  const [form, setForm] = useState({
    name: customer?.name || "",
    email: customer?.email || "",
    phone: customer?.phone || "",
    segment: customer?.segment || "New",
    status: customer?.status || "Active",
    spent: customer?.spent || "₹0",
    orders: customer?.orders || 0,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;

    onSave(
      {
        id: customer.id,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone?.trim() || "",
        segment: form.segment || "New",
      },
      form.status
    );
  };

  if (!customer) return null;

  const formContent = (
    <>
      <div className="flex justify-between items-center border-b border-[#ededf8] pb-3">
          <h2 className="m-0 text-[20px] font-extrabold text-[#191b23] tracking-[-0.02em] truncate mr-2">
            Edit Configuration · {customer.name}
          </h2>
          <button
            type="button"
            className="w-8 h-8 p-0 border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer transition-all duration-150 shrink-0"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3 max-[650px]:gap-2.5 mt-3.5">
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Sudeep Sharma"
              required
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. +91 9876543210"
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5 col-span-2 max-[650px]:col-span-1">
            <label className="text-[12px] font-extrabold text-[#191b23]">Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@email.com"
              required
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Customer Segment</label>
            <MasterDropdown
              options={MODAL_SEGMENT_OPTIONS}
              value={form.segment}
              onChange={(val) => setForm((prev) => ({ ...prev, segment: val }))}
              className="w-full !block"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Account Status</label>
            <MasterDropdown
              options={MODAL_STATUS_OPTIONS}
              value={form.status}
              onChange={(val) => setForm((prev) => ({ ...prev, status: val }))}
              className="w-full !block"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Total Orders (Read-only)</label>
            <input
              type="number"
              name="orders"
              value={form.orders}
              readOnly
              className="w-full border border-[#c2c6d5] rounded-lg bg-[#f3f4f6] text-[#6b7280] p-2.5 text-[13px] font-semibold outline-none cursor-not-allowed"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Total Spent (Read-only)</label>
            <input
              name="spent"
              value={typeof form.spent === "number" ? `₹${form.spent.toLocaleString("en-IN")}` : form.spent}
              readOnly
              className="w-full border border-[#c2c6d5] rounded-lg bg-[#f3f4f6] text-[#6b7280] p-2.5 text-[13px] font-semibold outline-none cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex justify-end max-[650px]:flex-col-reverse gap-2 mt-4">
          <button
            type="button"
            className="h-10 rounded-[9px] px-4 inline-flex items-center justify-center gap-2 text-[12.5px] font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-all duration-150 max-[650px]:w-full"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 rounded-[9px] px-4 inline-flex items-center justify-center gap-2 text-[12.5px] font-extrabold cursor-pointer border-0 bg-[#fd661d] hover:bg-[#e05512] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] transition-all duration-150 max-[650px]:w-full"
          >
            Save Configuration
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-2xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-[650px]:p-4"
            onSubmit={handleSubmit}
          >
            {formContent}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[130] grid place-items-center p-4 max-[650px]:p-[12px_10px] font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="bg-white rounded-xl w-full max-w-[640px] max-[650px]:w-[calc(100vw-20px)] p-5 max-[650px]:p-[16px_14px] shadow-[0_20px_60px_rgba(0,0,0,0.2)] max-[650px]:max-h-[88vh] max-[650px]:overflow-y-auto box-border overflow-visible"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}
