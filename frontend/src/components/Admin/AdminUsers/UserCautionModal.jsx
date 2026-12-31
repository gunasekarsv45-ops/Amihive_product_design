import React from "react";
import { motion } from "framer-motion";
import { FiAlertCircle, FiAlertTriangle, FiCheck, FiUserMinus, FiUserX, FiUserCheck } from "react-icons/fi";

/**
 * UserCautionModal
 * Confirmation and caution modal for dangerous admin user operations:
 * - "Remove Access" (demoting staff member to regular user)
 * - "Deactivate user" (suspending staff account)
 * - "Activate user" (restoring staff account)
 */
export default function UserCautionModal({
  user,
  action = "remove-access", // "remove-access" | "deactivate" | "activate"
  onClose,
  onConfirm,
  updating = false,
}) {
  if (!user) return null;

  const isRemoveAccess = action === "remove-access";
  const isDeactivate = action === "deactivate";
  const isActivate = action === "activate";

  const userName = user.name || user.email || user.id || "User";

  // Visual header styling according to action severity
  let modalTitle = "Action Caution";
  let icon = <FiAlertCircle />;
  let iconBg = "bg-[#ffe8e9] text-[#e5484d]";
  let confirmBtnLabel = isRemoveAccess ? "Remove Access" : isDeactivate ? "Deactivate User" : "Activate User";
  let confirmBtnClass = "bg-[#e5484d] hover:bg-[#c93b40] shadow-[0_4px_10px_rgba(229,72,77,0.25)]";

  if (isRemoveAccess) {
    modalTitle = "Remove Access Caution";
    icon = <FiUserMinus />;
    iconBg = "bg-[#ffe8e9] text-[#e5484d]";
    confirmBtnLabel = "Remove Access";
    confirmBtnClass = "bg-[#e5484d] hover:bg-[#c93b40] shadow-[0_4px_10px_rgba(229,72,77,0.25)]";
  } else if (isDeactivate) {
    modalTitle = "Deactivate User Caution";
    icon = <FiUserX />;
    iconBg = "bg-[#fff1f0] text-[#cf1322]";
    confirmBtnLabel = "Deactivate User";
    confirmBtnClass = "bg-[#cf1322] hover:bg-[#a8071a] shadow-[0_4px_10px_rgba(207,19,34,0.25)]";
  } else if (isActivate) {
    modalTitle = "Activate User Confirmation";
    icon = <FiUserCheck />;
    iconBg = "bg-[#e6f7ff] text-[#0056c3]";
    confirmBtnLabel = "Activate User";
    confirmBtnClass = "bg-[#0056c3] hover:bg-[#004094] shadow-[0_4px_10px_rgba(0,86,195,0.25)]";
  }

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border font-['Manrope',system-ui,sans-serif]"
      onClick={() => !updating && onClose()}
    >
      <motion.div
        className="w-[min(460px,100%)] p-6 text-center rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] border border-[#dfe4ef] box-border m-auto"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Severity Icon Badge */}
        <div className={`w-[52px] h-[52px] rounded-full ${iconBg} grid place-items-center text-2xl mx-auto mb-4`}>
          {icon}
        </div>

        {/* Modal Title */}
        <h3 className="text-[18px] font-extrabold text-[#10172f] m-0 mb-2">
          {modalTitle}
        </h3>

        {/* User Target Description */}
        <p className="text-[13px] text-[#47516b] m-0 mb-3.5 leading-relaxed">
          {isRemoveAccess && (
            <>
              Are you sure you want to remove administrator privileges for{" "}
              <strong className="text-[#10172f] font-bold">{userName}</strong>?
            </>
          )}
          {isDeactivate && (
            <>
              Are you sure you want to deactivate the administrator account for{" "}
              <strong className="text-[#10172f] font-bold">{userName}</strong>?
            </>
          )}
          {isActivate && (
            <>
              Are you sure you want to activate the administrator account for{" "}
              <strong className="text-[#10172f] font-bold">{userName}</strong>?
            </>
          )}
        </p>

        {/* User Summary Card */}
        <div className="bg-[#f8faff] border border-[#e2e8f0] rounded-lg p-2.5 mb-4 text-left flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#0056c3]/10 text-[#0056c3] font-extrabold text-xs grid place-items-center shrink-0">
              {user.avatar || (user.name ? user.name.slice(0, 2).toUpperCase() : "AD")}
            </div>
            <div className="min-w-0">
              <span className="block text-[12.5px] font-bold text-[#191b23] truncate">
                {user.name}
              </span>
              <span className="block text-[11px] text-[#64748b] truncate">
                {user.email}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#cbd5e1] text-[#334155] shrink-0">
            {user.role || "Staff"}
          </span>
        </div>

        {/* Contextual Caution Notice Box */}
        {isRemoveAccess && (
          <div className="bg-[#fff8f2] border border-[#fbd8be] rounded-lg p-3 mb-5 text-left flex items-start gap-2.5">
            <FiAlertTriangle className="text-[#e25510] text-base shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#7a3209] m-0 leading-normal font-medium">
              <strong>Caution:</strong> Removing access will demote this account to a regular customer. The user will immediately lose all staff rights, administrative controls, and dashboard visibility.
            </p>
          </div>
        )}

        {isDeactivate && (
          <div className="bg-[#fff8f2] border border-[#fbd8be] rounded-lg p-3 mb-5 text-left flex items-start gap-2.5">
            <FiAlertTriangle className="text-[#e25510] text-base shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#7a3209] m-0 leading-normal font-medium">
              <strong>Caution:</strong> Deactivating this user will suspend their account and immediately block all login attempts to the administrative portal.
            </p>
          </div>
        )}

        {isActivate && (
          <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-3 mb-5 text-left flex items-start gap-2.5">
            <FiCheck className="text-[#16a34a] text-base shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#166534] m-0 leading-normal font-medium">
              <strong>Notice:</strong> Reactivating this user restores full access to the administration portal with their assigned staff role and permissions.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2.5 justify-center">
          <button
            type="button"
            disabled={updating}
            className="flex-1 h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] transition-colors disabled:opacity-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={updating}
            className={`flex-1 h-9 px-3.5 rounded-lg border-0 text-white text-[12px] font-extrabold cursor-pointer flex items-center justify-center transition-colors disabled:opacity-60 ${confirmBtnClass}`}
            onClick={onConfirm}
          >
            {updating ? "Processing..." : confirmBtnLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
