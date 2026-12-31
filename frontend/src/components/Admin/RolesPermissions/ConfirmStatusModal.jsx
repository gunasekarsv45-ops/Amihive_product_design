import React from "react";
import { motion } from "framer-motion";
import { FiCheck, FiLock, FiX, FiAlertTriangle } from "react-icons/fi";
import { RoleIcon } from "./RolesPermissionsShared";

export default function ConfirmStatusModal({ role, onClose, onConfirm }) {
  if (!role) return null;
  const deactivating = role.status === "Active";

  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] max-md:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(480px,100%)] p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif]"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
            {deactivating ? "Deactivate Role" : "Activate Role"}
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>
        <div className="my-2.5 text-[12.5px] text-[#424753] font-medium leading-[1.4]">
          {deactivating
            ? `Users assigned to ${role.name} may lose administrative access associated with this role.`
            : `This will reactivate ${role.name} and restore its configured permissions.`}
        </div>
        {deactivating && (
          <div className="bg-[#fff8f2] border border-[#fbd8be] rounded-lg p-2.5 my-3 text-left flex items-start gap-2">
            <FiAlertTriangle className="text-[#e25510] text-sm shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-[#7a3209] m-0 leading-normal font-medium">
              <strong>Caution:</strong> Deactivating this role will immediately disable operational permissions for all staff members assigned to {role.name}.
            </p>
          </div>
        )}
        <div className="flex items-center gap-2.5 p-3 border border-[#ededf8] rounded-lg bg-[#fafbfe]">
          <RoleIcon role={role} />
          <div>
            <strong className="block text-xs font-bold text-[#191b23]">{role.name}</strong>
            <span className="block mt-0.5 text-[#424753] text-[11px] font-medium">{role.description}</span>
          </div>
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
            className={`h-10 px-[18px] border-0 rounded-lg text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all ${
              deactivating
                ? "bg-[#d32f2f] hover:bg-[#b71c1c]"
                : "bg-[#0b6b1d] hover:bg-[#084e14] shadow-[0_4px_10px_rgba(11,107,29,0.25)]"
            }`}
            type="button"
            onClick={onConfirm}
          >
            {deactivating ? <FiLock /> : <FiCheck />}
            {deactivating ? "Deactivate Role" : "Activate Role"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
