import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiShield, FiX } from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import { defaultRolePages, RolePill, systemPages } from "./AdminUsersShared";

export default function PermissionsModal({ user, onClose, onSave }) {
  const [selectedPages, setSelectedPages] = useState(
    user?.permissions || defaultRolePages[user?.role] || []
  );

  const togglePage = (pageId) => {
    setSelectedPages((prev) =>
      prev.includes(pageId) ? prev.filter((p) => p !== pageId) : [...prev, pageId]
    );
  };

  const handleSelectAll = () => {
    setSelectedPages(systemPages.map((p) => p.id));
  };

  const handleClearAll = () => {
    setSelectedPages([]);
  };

  const handleResetDefaults = () => {
    setSelectedPages([...(defaultRolePages[user?.role] || [])]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...user,
      permissions: selectedPages,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] max-md:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(640px,100%)] max-h-[92vh] overflow-y-auto p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
                Edit Permissions: {user?.name}
              </h2>
              {user?.role && <RolePill role={user.role} />}
            </div>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium m-0">
              Customize administrative page access permissions for this account
            </p>
          </div>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Page Permissions */}
        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-2.5 mb-2.5">
            <h4 className="m-0 text-[13px] font-extrabold text-[#10172f] flex items-center gap-2">
              Assigned Page Permissions
              <span className="text-[11px] font-bold bg-[#e7efff] text-[#0056c3] px-2 py-0.5 rounded-full">
                {selectedPages.length} of {systemPages.length} Selected
              </span>
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-bold cursor-pointer p-0 hover:underline"
                onClick={handleSelectAll}
              >
                Select All
              </button>
              <span className="text-[#c2c6d5]">•</span>
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-bold cursor-pointer p-0 hover:underline"
                onClick={handleClearAll}
              >
                Unselect All
              </button>
              <span className="text-[#c2c6d5]">•</span>
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-bold cursor-pointer p-0 hover:underline"
                onClick={handleResetDefaults}
              >
                Reset ({user?.role})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-2 max-h-80 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {systemPages.map((page) => {
              const Icon = page.icon;
              const isChecked = selectedPages.includes(page.id);
              return (
                <div
                  key={page.id}
                  className={`flex items-center gap-2.5 p-2.5 px-3 border rounded-[9px] cursor-pointer transition-all select-none ${
                    isChecked
                      ? "bg-[#f0f6ff] border-[#93c5fd]"
                      : "bg-white border-[#ededf8] hover:bg-[#f8faff] hover:border-[#c2c6d5]"
                  }`}
                  onClick={() => togglePage(page.id)}
                >
                  <AnimatedCheckbox
                    checked={isChecked}
                    onChange={() => togglePage(page.id)}
                  />
                  <div
                    className={`w-[30px] h-[30px] rounded-[7px] grid place-items-center text-sm shrink-0 ${
                      isChecked ? "bg-[#dbeafe] text-[#0056c3]" : "bg-[#f1f5f9] text-[#0056c3]"
                    }`}
                  >
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="block text-xs font-bold text-[#10172f] truncate">
                      {page.name}
                    </span>
                    <span className="block text-[10px] text-[#64748b] font-medium mt-px">
                      {page.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-2.5 mt-[22px] pt-3.5 border-t border-[#ededf8]">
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
            <FiCheck /> Save Permissions
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
