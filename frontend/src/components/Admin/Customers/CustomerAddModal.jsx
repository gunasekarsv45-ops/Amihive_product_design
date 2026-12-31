import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { MODAL_SEGMENT_OPTIONS } from "./CustomersShared";

export default function CustomerAddModal({ onClose, onAdd, loading = false, isPage = false }) {
  const [f, setF] = useState({ name: "", email: "", phone: "+91 ", segment: "New" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!f.name || !f.email) return;

    const trimmedPhone = f.phone ? f.phone.trim() : "";
    const cleanPhone = trimmedPhone && trimmedPhone !== "+91" && trimmedPhone !== "+91 " ? trimmedPhone : null;

    onAdd({
      name: f.name.trim().slice(0, 100),
      email: f.email.trim(),
      phone: cleanPhone,
      segment: f.segment || "New",
      country: "India",
    });
  };

  const formContent = (
    <>
      <div className="flex justify-between items-center border-b border-[#ededf8] pb-3">
          <h2 className="m-0 text-[20px] font-extrabold text-[#191b23] tracking-[-0.02em]">
            Add New Customer
          </h2>
          <button
            type="button"
            className="w-8 h-8 p-0 border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer transition-all duration-150"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3 max-[650px]:gap-2.5 mt-3.5">
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Full Name</label>
            <input
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
              placeholder="e.g. Sudeep Sharma"
              required
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">Phone Number</label>
            <input
              value={f.phone}
              onChange={(e) => setF({ ...f, phone: e.target.value })}
              placeholder="e.g. +91 9876543210"
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5 col-span-2 max-[650px]:col-span-1">
            <label className="text-[12px] font-extrabold text-[#191b23]">Email Address</label>
            <input
              type="email"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
              placeholder="name@email.com"
              required
              className="w-full border border-[#c2c6d5] focus:border-[#0056c3] rounded-lg bg-white p-2.5 text-[13px] font-semibold text-[#191b23] outline-none transition-colors duration-150"
            />
          </div>
          <div className="grid gap-1.5 col-span-2 max-[650px]:col-span-1">
            <label className="text-[12px] font-extrabold text-[#191b23]">Segment</label>
            <MasterDropdown
              options={MODAL_SEGMENT_OPTIONS}
              value={f.segment}
              onChange={(val) => setF({ ...f, segment: val })}
              className="w-full !block"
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
            <FiPlus /> Add Customer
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
        className="bg-white rounded-xl w-full max-w-[500px] max-[650px]:w-[calc(100vw-20px)] p-5 max-[650px]:p-[16px_14px] shadow-[0_20px_60px_rgba(0,0,0,0.2)] max-[650px]:max-h-[88vh] max-[650px]:overflow-y-auto box-border overflow-visible"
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
