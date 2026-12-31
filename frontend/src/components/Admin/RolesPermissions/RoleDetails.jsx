import React from "react";
import { FiCheck, FiCopy, FiEdit2, FiLock, FiX } from "react-icons/fi";
import {
  availablePages,
  getPermissionForPage,
  RoleIcon,
  StatusPill,
  TypePill,
} from "./RolesPermissionsShared";

export default function RoleDetails({
  role,
  onClose,
  onEditPermissions,
  onToggleStatus,
  onDuplicate,
  onEdit,
  onDelete,
}) {
  if (!role) return null;

  return (
    <div
      className="max-[980px]:fixed max-[980px]:inset-0 max-[980px]:bg-[#10172f]/45 max-[980px]:backdrop-blur-[2px] max-[980px]:z-[100] max-[980px]:p-4 max-[980px]:grid max-[980px]:place-items-center"
      onClick={onClose}
    >
      <aside
        className="p-[18px] bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] font-['Manrope',system-ui,sans-serif] max-[980px]:w-[min(540px,100%)] max-[980px]:max-h-[88vh] max-[980px]:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2.5 mb-3.5">
          <h3 className="m-0 text-[15px] font-extrabold text-[#191b23]">Role Details</h3>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="flex items-start gap-3 mb-4">
          <RoleIcon role={role} className="!w-12 !h-12 !text-[22px]" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <strong className="text-base font-extrabold text-[#191b23]">{role.name}</strong>
              <TypePill type={role.type} />
            </div>
            <p className="m-[4px_0_0] text-[#424753] text-xs font-medium">
              {role.description}
            </p>
          </div>
        </div>

        <div className="p-3 bg-[#fafbfe] rounded-lg border border-[#ededf8] grid grid-cols-2 gap-2.5 mb-3.5 text-xs">
          <div>
            <span className="block text-[#424753] font-medium text-[11px]">Status</span>
            <div className="mt-1">
              <StatusPill status={role.status} />
            </div>
          </div>
          <div>
            <span className="block text-[#424753] font-medium text-[11px]">Assigned Users</span>
            <strong className="block text-[13px] font-extrabold text-[#191b23] mt-1">
              {role.users} Users
            </strong>
          </div>
          <div>
            <span className="block text-[#424753] font-medium text-[11px]">Created On</span>
            <strong className="block text-[12px] font-bold text-[#191b23] mt-0.5">
              {role.createdOn}
            </strong>
          </div>
          <div>
            <span className="block text-[#424753] font-medium text-[11px]">Created By</span>
            <strong className="block text-[12px] font-bold text-[#191b23] mt-0.5">
              {role.createdBy}
            </strong>
          </div>
        </div>

        <div className="pt-3.5 border-t border-[#ededf8]">
          <div className="flex justify-between items-center mb-2.5 flex-wrap gap-1.5">
            <div className="flex items-center gap-2">
              <h4 className="m-0 text-[13px] font-extrabold text-[#191b23]">Role Permissions &amp; Pages</h4>
              <span className="text-[11px] font-bold bg-[#def6e5] text-[#138a42] px-2 py-0.5 rounded-full">
                {availablePages.filter((p) => getPermissionForPage(role, p) !== "No Access").length} Pages Active
              </span>
            </div>
            <button
              type="button"
              className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
              onClick={() => onEditPermissions(role)}
            >
              Edit Permissions
            </button>
          </div>
          <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-2 max-h-80 overflow-y-auto pr-1 mt-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {availablePages.map((page) => {
              const access = getPermissionForPage(role, page);
              const hasAccess = access !== "No Access";
              const accessColor =
                access === "Full Access"
                  ? "text-[#138a42]"
                  : access === "Write Access"
                  ? "text-[#d66c00]"
                  : "text-[#0056c3]";

              return (
                <div
                  key={page.id}
                  className={`flex items-center gap-2 p-2 px-2.5 rounded-lg border text-xs ${
                    hasAccess
                      ? "bg-[#f4fbf6] border-[#d1f2dc]"
                      : "bg-[#fafbfe] border-[#ededf8] opacity-70"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md grid place-items-center text-xs shrink-0 ${
                      hasAccess
                        ? "bg-[#def6e5] text-[#138a42]"
                        : "bg-[#f0f2f7] text-[#9ba6bc]"
                    }`}
                  >
                    {hasAccess ? <FiCheck /> : <FiX />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-xs text-[#191b23] truncate">
                      {page.name}
                    </strong>
                    <span
                      className={`text-[11px] block ${
                        hasAccess ? `${accessColor} font-bold` : "text-[#424753] font-medium"
                      }`}
                    >
                      {access}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2 mt-5 flex-wrap">
          <button
            className="flex-1 h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={() => onEdit(role)}
          >
            <FiEdit2 size={13} /> Edit
          </button>
          <button
            className="flex-1 h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={() => onDuplicate(role)}
          >
            <FiCopy size={13} /> Duplicate
          </button>
          <button
            className={`flex-1 h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#c2c6d5] bg-white ${
              role.status === "Active"
                ? "text-[#d32f2f] hover:bg-[#ffe8eb] hover:border-[#d32f2f]"
                : "text-[#138a42] hover:bg-[#def6e5] hover:border-[#138a42]"
            }`}
            type="button"
            onClick={() => onToggleStatus(role)}
          >
            {role.status === "Active" ? <FiLock size={13} /> : <FiCheck size={13} />}
            {role.status === "Active" ? "Deactivate" : "Activate"}
          </button>
          {role.type === "Custom" && onDelete && (
            <button
              className="w-full h-9 rounded-lg px-3 inline-flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all border border-[#d32f2f] bg-white text-[#d32f2f] hover:bg-[#ffe8eb]"
              type="button"
              onClick={() => onDelete(role)}
            >
              Delete Role
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
