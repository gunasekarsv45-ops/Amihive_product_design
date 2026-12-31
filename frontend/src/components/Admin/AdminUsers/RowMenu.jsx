import React from "react";
import { motion } from "framer-motion";

export default function RowMenu({
  user,
  onSelect,
  onEdit,
  onToggleStatus,
  onResend,
  onClose,
  dropUp = false,
}) {
  return (
    <>
      <div
        className="fixed inset-0 z-[99990] bg-transparent"
        onClick={onClose}
      />
      <motion.div
        className={`absolute right-0 ${
          dropUp ? "bottom-[38px]" : "top-[38px]"
        } w-[165px] z-[99999] p-1.5 border border-[#c2c6d5] rounded-xl bg-white flex flex-col gap-0.5 font-['Manrope',system-ui,sans-serif]`}
        style={{
          boxShadow:
            "0 14px 40px -4px rgba(16, 24, 40, 0.24), 0 6px 16px -2px rgba(16, 24, 40, 0.12)",
        }}
        initial={{ opacity: 0, y: dropUp ? 6 : -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: dropUp ? 6 : -6 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
      >
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onSelect(user);
            onClose();
          }}
        >
          Toggle user details
        </button>
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onEdit(user);
            onClose();
          }}
        >
          Edit user
        </button>
        {user.status === "Invited" && (
          <button
            type="button"
            className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#0056c3] cursor-pointer transition-colors hover:bg-[#f0f5ff] flex items-center"
            onClick={() => {
              onResend(user);
              onClose();
            }}
          >
            Resend invitation
          </button>
        )}
        {user.status !== "Invited" && (
          <button
            type="button"
            className={`w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold cursor-pointer transition-colors flex items-center ${
              user.status === "Active"
                ? "text-[#d32f2f] hover:bg-[#ffe8eb]"
                : "text-[#138a42] hover:bg-[#def6e5]"
            }`}
            onClick={() => {
              onToggleStatus(user);
              onClose();
            }}
          >
            {user.status === "Active" ? "Deactivate user" : "Activate user"}
          </button>
        )}
      </motion.div>
    </>
  );
}
