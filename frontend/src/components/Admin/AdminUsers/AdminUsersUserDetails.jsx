import React from "react";
import {
  FiActivity,
  FiCalendar,
  FiEdit2,
  FiLock,
  FiPhone,
  FiUserMinus,
  FiX,
} from "react-icons/fi";
import { RolePill, StatusPill } from "./AdminUsersShared";

export default function AdminUsersUserDetails({
  user,
  roles = [],
  onClose,
  onEditPermissions,
  onDemote,
  onResetPassword,
  onEdit,
  isModal = false,
}) {
  if (!user) return null;

  // Find matching role permissions from endpoint 7
  const matchingRole = roles.find(
    (r) => String(r.name).toLowerCase() === String(user.role).toLowerCase()
  );
  const activePermissions = matchingRole?.permissions
    ? Object.entries(matchingRole.permissions)
        .filter(([, lvl]) => lvl && lvl !== "No Access")
        .map(([page]) => page)
    : user.permissions || [];

  const initials = user.avatar || (user.name ? user.name.slice(0, 2).toUpperCase() : "AD");

  const content = (
    <>
      <div className="flex items-center justify-between gap-2.5 mb-3.5">
        <h3 className="m-0 text-[15px] font-extrabold text-[#191b23]">Staff User Details</h3>
        <button
          className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          <FiX />
        </button>
      </div>

      <div className="flex items-start gap-3.5 mb-4">
        <div className="w-14 h-14 rounded-full overflow-hidden bg-[#0056c3] relative border border-[#c2c6d5] shrink-0 grid place-items-center">
          <span className="font-extrabold text-white text-base">
            {initials}
          </span>
          {user.status === "Active" && (
            <span className="absolute right-0.5 bottom-0.5 w-3 h-3 border-2 border-white rounded-full bg-[#138a42]" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <strong className="text-sm font-extrabold text-[#191b23]">{user.name}</strong>
            <RolePill role={user.role} />
          </div>
          <span className="block mt-1 text-[#424753] text-[11.5px] font-medium">
            {user.email}
          </span>
          {user.mobile && user.mobile !== "—" && (
            <div className="mt-1 flex items-center gap-1.5 text-[#424753] text-[11.5px] font-medium">
              <FiPhone size={12} /> {user.mobile}
            </div>
          )}
          <div className="mt-1 flex items-center gap-1.5 text-[#424753] text-[11.5px] font-medium">
            <FiActivity size={13} /> Status: {user.status}
          </div>
        </div>
      </div>

      <div className="pt-3.5 border-t border-[#ededf8]">
        <div className="flex justify-between items-center mb-2">
          <h4 className="m-0 text-[13px] font-extrabold text-[#191b23]">Role & Module Permissions</h4>
        </div>
        <div className="mb-2.5 text-xs">
          <span className="text-[#424753]">Assigned Role: </span>
          <strong className="text-[#0056c3] font-bold">{user.role}</strong>
        </div>
        <div className="text-xs font-bold text-[#191b23]">
          Module Permissions ({activePermissions.length})
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {activePermissions.length > 0 ? (
            activePermissions.map((p) => (
              <span
                key={p}
                className="h-6 px-2.5 rounded-md bg-[#f0f2f7] text-[#191b23] inline-flex items-center text-[11px] font-bold"
              >
                {p}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#667085] italic">
              Standard {user.role} permissions applied.
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#ededf8]">
        <div className="flex justify-between items-center mb-2">
          <h4 className="m-0 text-[13px] font-extrabold text-[#191b23]">Account Access</h4>
          <StatusPill status={user.status} />
        </div>
        <div className="flex gap-2 mt-3.5 flex-wrap">
          <button
            className="flex-1 h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={() => onEdit(user)}
          >
            <FiEdit2 size={13} /> Edit Profile
          </button>
          {onDemote && (
            <button
              className="flex-1 h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#fecaca] bg-white text-[#dc2626] hover:bg-[#fef2f2]"
              type="button"
              onClick={() => onDemote(user)}
              title="Remove admin privileges and demote to regular user"
            >
              <FiUserMinus size={13} /> Remove Access
            </button>
          )}
        </div>
      </div>
    </>
  );

  if (isModal) {
    return content;
  }

  return (
    <aside className="p-[18px] bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] font-['Manrope',system-ui,sans-serif]">
      {content}
    </aside>
  );
}
