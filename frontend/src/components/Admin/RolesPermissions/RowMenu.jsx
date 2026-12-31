import React from "react";
import { motion } from "framer-motion";

export default function RowMenu({
  role,
  onSelect,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onDelete,
  onClose,
}) {
  const isSystem = role.type === "System";

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-transparent"
        onClick={onClose}
      />
      <motion.div
        className="absolute right-0 top-9 w-[165px] z-50 p-1.5 border border-[#c2c6d5] rounded-lg bg-white shadow-[0_4px_14px_rgba(0,0,0,0.06)] font-['Manrope',system-ui,sans-serif]"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
      >
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onSelect(role);
            onClose();
          }}
        >
          View details
        </button>
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onEdit(role);
            onClose();
          }}
        >
          Edit role
        </button>
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onDuplicate(role);
            onClose();
          }}
        >
          Duplicate role
        </button>
        <button
          type="button"
          className={`w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold cursor-pointer transition-colors flex items-center ${
            role.status === "Active"
              ? "text-[#d32f2f] hover:bg-[#ffe8eb]"
              : "text-[#138a42] hover:bg-[#def6e5]"
          }`}
          onClick={() => {
            onToggleStatus(role);
            onClose();
          }}
        >
          {role.status === "Active" ? "Deactivate role" : "Activate role"}
        </button>
        {!isSystem && onDelete && (
          <button
            type="button"
            className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#d32f2f] cursor-pointer transition-colors hover:bg-[#ffe8eb] flex items-center border-t border-[#ededf8] mt-1 pt-1"
            onClick={() => {
              onDelete(role);
              onClose();
            }}
          >
            Delete role
          </button>
        )}
      </motion.div>
    </>
  );
}
