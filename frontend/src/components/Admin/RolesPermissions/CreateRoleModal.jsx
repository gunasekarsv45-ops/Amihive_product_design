import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiPlus, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { availablePages } from "./RolesPermissionsShared";
import PageAssignmentSection from "./PageAssignmentSection";

export default function CreateRoleModal({ onClose, onCreate, isPage = false }) {
  const [form, setForm] = useState({ name: "", subtitle: "", description: "", status: "Active" });

  const [selectedPages, setSelectedPages] = useState(() => {
    const map = {};
    availablePages.forEach((p) => {
      map[p.id] = ["Dashboard", "Orders", "Products"].includes(p.id);
    });
    return map;
  });

  const [pageAccess, setPageAccess] = useState(() => {
    const map = {};
    availablePages.forEach((p) => {
      map[p.id] = "Full Access";
    });
    return map;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const permissions = {};
    availablePages.forEach((p) => {
      permissions[p.name] = selectedPages[p.id] ? pageAccess[p.id] || "Full Access" : "No Access";
    });
    // Legacy mapping support
    permissions["Reports"] = selectedPages["Analytics"] ? pageAccess["Analytics"] || "Full Access" : "No Access";
    permissions["Users"] = selectedPages["Admin Users"] ? pageAccess["Admin Users"] || "Full Access" : "No Access";
    permissions["Finance"] = selectedPages["Payments"] ? pageAccess["Payments"] || "Full Access" : "No Access";
    permissions["Marketing"] = (selectedPages["Banners"] || selectedPages["Coupons"] || selectedPages["Reviews"]) ? "Full Access" : "No Access";

    const pages = availablePages.filter((p) => selectedPages[p.id]).map((p) => p.id);

    onCreate({
      ...form,
      permissions,
      pages,
    });
  };

  const formContent = (
    <>
      <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">Create Role</h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>
        <div className="my-2.5 text-[12.5px] text-[#424753] font-medium">
          Create a custom administrative role and assign the relevant pages and access levels.
        </div>

        <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-[#10172f]">Role Name *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Warehouse Manager"
              className="w-full h-10 px-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] font-inherit focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-[#10172f]">Short Label</span>
            <input
              value={form.subtitle}
              onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
              placeholder="Role summary"
              className="w-full h-10 px-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] font-inherit focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-[#10172f]">Status</span>
            <MasterDropdown
              options={["Active", "Inactive"]}
              value={form.status}
              onChange={(val) => setForm((f) => ({ ...f, status: val }))}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-[#10172f]">Type</span>
            <input
              value="Custom"
              disabled
              className="w-full h-10 px-3 border border-[#c2c6d5] rounded-lg bg-[#f8f9fc] text-[#64748b] text-[12.5px] font-inherit cursor-not-allowed"
            />
          </label>
          <label className="flex flex-col gap-1.5 col-span-2 max-sm:col-span-1">
            <span className="text-xs font-bold text-[#10172f]">Description</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the responsibilities of this role..."
              className="w-full min-h-[64px] p-2.5 border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] font-inherit resize-y focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </label>
        </div>

        {/* Interactive Page Assignment Component */}
        <PageAssignmentSection
          selectedPages={selectedPages}
          setSelectedPages={setSelectedPages}
          pageAccess={pageAccess}
          setPageAccess={setPageAccess}
        />

        <div className="flex justify-end gap-2.5 mt-5 pt-3.5 border-t border-[#ededf8]">
          <button
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="submit"
          >
            <FiPlus /> Create Role
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-3xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-md:p-4"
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
      className="fixed inset-0 grid place-items-center p-4 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] max-md:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(720px,100%)] max-h-[92vh] overflow-y-auto p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
