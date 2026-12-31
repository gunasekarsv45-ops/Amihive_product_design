import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiUser, FiUserPlus, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { defaultRolePages } from "./AdminUsersShared";
import adminUserService from "../../../services/Admin/adminUserService";

export default function AddUserModal({ onClose, onAdd, isPage = false }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [role, setRole] = useState("");
  const [selectedPages, setSelectedPages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Load roles created in Roles & Permissions
  useEffect(() => {
    let active = true;

    adminUserService
      .getAssignableRoles()
      .then((list) => {
        if (!active) return;
        setRoles(list);
        if (list.length > 0) {
          const first = list[0].name;
          setRole(first);
          setSelectedPages([...(defaultRolePages?.[first] || [])]);
        }
      })
      .catch((err) => {
        if (!active) return;
        setValidationError(err?.message || "Failed to load roles.");
      })
      .finally(() => {
        if (active) setRolesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const roleNames = roles.map((r) => r.name);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setSelectedPages([...(defaultRolePages?.[newRole] || [])]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError("");

    if (!email.trim()) {
      setValidationError("Email is required.");
      return;
    }
    if (!password) {
      setValidationError("Password is required.");
      return;
    }
    if (!role) {
      setValidationError("Please select a staff role.");
      return;
    }

    const selectedRole = roles.find((r) => r.name === role);

    setSubmitting(true);
    const result = onAdd({
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      password,
      role,
      roleId: selectedRole?.id,
      permissions: selectedPages,
    });

    if (result && typeof result.then === "function") {
      result
        .then(() => {
          onClose();
        })
        .catch((err) => {
          setValidationError(err?.message || "Failed to add user.");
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
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">Add Admin Staff User</h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium m-0">
              Create a staff account with administrative privileges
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

        {/* Input Fields */}
        <div className="mt-4 flex flex-col gap-3.5">
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10172f]">Full Name</label>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
              <input
                className="w-full h-10 border border-[#c2c6d5] rounded-lg bg-white pl-9 pr-3 text-xs font-medium text-[#191b23] outline-none transition-all focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                placeholder="e.g. Karan Verma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Email Address (Required) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10172f]">
              Email Address <span className="text-[#dc2626]">*</span>
            </label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
              <input
                type="email"
                required
                className="w-full h-10 border border-[#c2c6d5] rounded-lg bg-white pl-9 pr-3 text-xs font-medium text-[#191b23] outline-none transition-all focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                placeholder="e.g. user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Mobile Number & Role */}
          <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#10172f]">Mobile Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
                <input
                  type="tel"
                  className="w-full h-10 border border-[#c2c6d5] rounded-lg bg-white pl-9 pr-3 text-xs font-medium text-[#191b23] outline-none transition-all focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                  placeholder="e.g. 9123456780"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#10172f]">
                Staff Role <span className="text-[#dc2626]">*</span>
              </label>
              <MasterDropdown
                options={
                  roleNames.length
                    ? roleNames
                    : [rolesLoading ? "Loading roles..." : "No roles available"]
                }
                value={role || (rolesLoading ? "Loading roles..." : "No roles available")}
                onChange={handleRoleChange}
              />
            </div>
          </div>

          {/* Password (Required) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10172f]">
              Initial Password <span className="text-[#dc2626]">*</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                className="w-full h-10 border border-[#c2c6d5] rounded-lg bg-white pl-9 pr-10 text-xs font-medium text-[#191b23] outline-none transition-all focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                placeholder="Temporary login password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 border-0 bg-transparent text-[#94a3b8] hover:text-[#1e293b] cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            <span className="text-[11px] text-[#64748b]">
              The user can change their password after signing in.
            </span>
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
            disabled={submitting || !email.trim() || !password || !role}
          >
            <FiUserPlus /> {submitting ? "Adding..." : "Add Admin User"}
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
        className="w-[min(580px,100%)] max-h-[92vh] overflow-y-auto p-[22px_24px] max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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