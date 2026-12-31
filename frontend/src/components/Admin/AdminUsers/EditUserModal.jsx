import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiPhone, FiMail, FiUser, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import adminUserService from "../../../services/Admin/adminUserService";

export default function EditUserModal({ user, onClose, onSave, isPage = false }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [mobile, setMobile] = useState(user?.mobile && user?.mobile !== "—" ? user.mobile : "");
  const [role, setRole] = useState(user?.role || "");
  const [roleNames, setRoleNames] = useState(user?.role ? [user.role] : []);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Load roles created in Roles & Permissions
  useEffect(() => {
    let active = true;

    adminUserService
      .getAssignableRoles()
      .then((list) => {
        if (!active) return;
        const names = list.map((r) => r.name);
        // Keep the user's current role selectable even if it is inactive/legacy
        if (user?.role && !names.some((n) => n.toLowerCase() === user.role.toLowerCase())) {
          names.unshift(user.role);
        }
        setRoleNames(names);
      })
      .catch((err) => {
        if (!active) return;
        setValidationError(err?.message || "Failed to load roles.");
      });

    return () => {
      active = false;
    };
  }, [user?.role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError("");

    if (!email.trim()) {
      setValidationError("Email is required.");
      return;
    }
    if (!role) {
      setValidationError("Please select a staff role.");
      return;
    }

    setSubmitting(true);
    const result = onSave(user.rawId || user.id, {
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      role,
    });

    if (result && typeof result.then === "function") {
      result
        .then(() => {
          onClose();
        })
        .catch((err) => {
          setValidationError(err?.message || "Failed to update staff user.");
        })
        .finally(() => {
          setSubmitting(false);
        });
    } else {
      setSubmitting(false);
      onClose();
    }
  };

  const formContent = (
    <>
      <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Edit Staff Profile
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium m-0">
              Update staff profile details and assigned role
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

        {validationError && (
          <div className="mt-3.5 p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-xs font-semibold">
            {validationError}
          </div>
        )}

        {/* Basic Details */}
        <div className="mt-4 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10172f]">Full Name</label>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karan Verma"
                className="w-full h-10 pl-9 pr-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-xs font-medium focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10172f]">
              Email Address <span className="text-[#dc2626]">*</span>
            </label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. user@example.com"
                className="w-full h-10 pl-9 pr-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-xs font-medium focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#10172f]">Mobile Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9123456780"
                  className="w-full h-10 pl-9 pr-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-xs font-medium focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#10172f]">Staff Role</label>
              <MasterDropdown
                options={roleNames.length ? roleNames : [role || "Loading roles..."]}
                value={role}
                onChange={setRole}
                dropUp
              />
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-2.5 mt-6 pt-3.5 border-t border-[#ededf8]">
          <button
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] disabled:opacity-60 disabled:cursor-not-allowed"
            type="submit"
            disabled={submitting || !email.trim() || !role}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-2xl mx-auto">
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
        className="w-[min(540px,100%)] max-h-[92vh] overflow-y-auto p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}