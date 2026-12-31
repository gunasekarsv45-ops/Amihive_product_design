import React from "react";
import { useNavigate } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import { useAuth } from "../../../context/AuthContext";
import { firstAllowedPath } from "../../../utils/roles";

export default function AccessDenied({ page }) {
  const navigate = useNavigate();
  const { role, permissions, currentUser, logout } = useAuth();
  const home = firstAllowedPath(role, permissions);

  const handleSignOut = () => {
    logout().finally(() => navigate("/login", { replace: true }));
  };

  return (
    <div className="flex-1 grid place-items-center p-6 font-['Manrope',system-ui,sans-serif]">
      <div className="w-[min(460px,100%)] text-center bg-white border border-[#ededf8] rounded-2xl p-8 shadow-[0_12px_40px_rgba(16,24,40,0.08)]">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full grid place-items-center bg-[#ffe8eb] text-[#d32f2f] text-2xl">
          <FiLock />
        </div>
        <h2 className="m-0 mb-2 text-[20px] font-extrabold text-[#10172f]">Access denied</h2>
        <p className="m-0 mb-1 text-[13.5px] text-[#424753] leading-relaxed">
          Your role{currentUser?.roleName ? ` (${currentUser.roleName})` : ""} does not have
          permission to open {page ? <strong>{page}</strong> : "this page"}.
        </p>
        <p className="m-0 mb-5 text-[12.5px] text-[#667085]">
          Please contact an administrator if you need access.
        </p>
        <div className="flex justify-center gap-2.5">
          {home && (
            <button
              type="button"
              onClick={() => navigate(home, { replace: true })}
              className="h-10 px-[18px] rounded-lg border-0 bg-[#0056c3] text-white text-[13px] font-bold cursor-pointer hover:bg-[#004aa8]"
            >
              Go to my pages
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="h-10 px-[18px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[13px] font-bold cursor-pointer hover:bg-[#f3f3fe]"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}