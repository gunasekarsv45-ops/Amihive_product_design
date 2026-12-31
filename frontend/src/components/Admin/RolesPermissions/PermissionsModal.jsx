import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiShield, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { availablePages, getPermissionForPage } from "./RolesPermissionsShared";

export default function PermissionsModal({ role, onClose, onSave }) {
  const [permissions, setPermissions] = useState({ ...role.permissions });

  const handleSave = () => {
    onSave({
      ...role,
      permissions,
      pages: availablePages
        .filter((p) => getPermissionForPage({ permissions }, p) !== "No Access")
        .map((p) => p.id),
      lastUpdated: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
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
      <motion.div
        className="w-[min(680px,100%)] max-h-[92vh] overflow-y-auto p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
            Edit Permissions — {role.name}
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>
        <div className="my-2.5 text-[12.5px] text-[#424753] font-medium">
          Configure access levels for each administrative module and page.
        </div>
        <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {availablePages.map((page) => {
            const currentAccess = getPermissionForPage({ permissions }, page);
            const PageIcon = page.icon;
            return (
              <div
                className="flex items-center justify-between gap-3 p-2.5 px-3 border border-[#ededf8] rounded-lg bg-white"
                key={page.id}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`w-8 h-8 rounded-lg grid place-items-center text-sm shrink-0 ${
                      currentAccess !== "No Access"
                        ? "bg-[#dbeafe] text-[#0056c3]"
                        : "bg-[#f1f5f9] text-[#64748b]"
                    }`}
                  >
                    <PageIcon />
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-[13px] font-bold text-[#191b23] truncate">
                      {page.name}
                    </strong>
                    <div className="text-[11px] text-[#424753] font-medium truncate">
                      {page.description}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 w-[140px] max-md:w-[120px]">
                  <MasterDropdown
                    options={["Full Access", "Write Access", "Read Access", "No Access"]}
                    value={currentAccess}
                    onChange={(val) =>
                      setPermissions((current) => ({
                        ...current,
                        [page.name]: val,
                        [page.id]: val,
                      }))
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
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
            type="button"
            onClick={handleSave}
          >
            <FiShield /> Save Permissions
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
