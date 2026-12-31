import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { AuthBanner, EyeIcon, EyeOffIcon } from "../Universal";

export default function ResetPasswordContent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const { resetPassword } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  /**
   * Endpoint 2: POST /api/users/reset-password
   * Sets new password using token from email link.
   * Uses AuthContext.resetPassword with .then(), .catch(), .finally()
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (!token) {
      setError("Invalid or missing reset token. Please request a new link.");
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must contain at least 6 characters.");
      return;
    }

    if (newPassword.length > 72) {
      setError("New password is too long (maximum 72 characters).");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setError("");
    setIsLoading(true);

    resetPassword({
      token,
      newPassword,
    })
      .then((msg) => {
        setSuccessMessage(
          msg || "Password has been reset successfully. You can now log in with your new password."
        );
        setIsSuccess(true);
      })
      .catch((err) => {
        const msg = err?.message || "Invalid or expired reset link. Please request a new one.";
        setError(msg);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="w-full max-w-full min-h-screen min-h-[100dvh] p-3 sm:p-4 flex flex-col justify-center items-center mx-auto bg-[#F7F6F2] overflow-x-hidden relative font-['Manrope',sans-serif] text-[#171B1B]">
      <div className="w-full max-w-[480px] lg:max-w-[1020px] mx-auto grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[20px] sm:rounded-[24px] lg:rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(18,59,58,0.08)] border border-[#DDE9E4]">
        {/* LEFT PANEL */}
        <AuthBanner placement="Forgot Password" storageKey="amihive_auth_banner_forgot" />

        {/* RIGHT PANEL */}
        <div className="py-7 px-4 sm:py-9 sm:px-6 md:p-8 flex items-center justify-center min-w-0">
          <div className="w-full max-w-[380px] mx-auto">
            {/* CASE 1: NO TOKEN IN URL */}
            {!token ? (
              <div className="bg-[#FFF8F6] border border-[#FAD7CE] rounded-2xl py-6 px-5 text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#B82B2B] text-white flex items-center justify-center mx-auto mb-3">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div className="text-[17px] font-extrabold text-[#992222] mb-1.5">
                  Invalid Link
                </div>
                <div className="text-[13px] text-[#707776] leading-[1.55] mb-4">
                  This password reset link is invalid or missing a security token. Tokens are valid for 15 minutes and can only be used once.
                </div>
                <Link
                  to="/forgot-password"
                  className="inline-block py-2.5 px-4 bg-[#123B3A] text-white text-[13px] font-bold rounded-xl no-underline transition-all hover:bg-[#0D2D2C]"
                >
                  Request a new reset link
                </Link>
              </div>
            ) : isSuccess ? (
              /* CASE 2: SUCCESS STATE */
              <div className="bg-[#F2F7F5] border border-[#B7D6CE] rounded-2xl py-6 px-5 text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#123B3A] text-white flex items-center justify-center mx-auto mb-3">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div className="text-[17px] font-extrabold text-[#123B3A] mb-1.5">
                  Password Reset Complete
                </div>
                <div className="text-[13px] text-[#707776] leading-[1.55] mb-5">
                  {successMessage}
                </div>
                <button
                  type="button"
                  className="w-full h-11 bg-[#123B3A] border-none rounded-xl text-white text-[14.5px] font-bold cursor-pointer shadow-[0_4px_14px_rgba(18,59,58,0.22)] transition-all duration-200 hover:bg-[#0D2D2C] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(18,59,58,0.32)] active:translate-y-0"
                  onClick={() => navigate("/login", { replace: true })}
                >
                  Proceed to Sign In
                </button>
              </div>
            ) : (
              /* CASE 3: ACTIVE FORM */
              <>
                <div className="text-center mb-4 sm:mb-4.5">
                  <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#171B1B] tracking-[-0.5px]">
                    Set New Password
                  </h1>
                  <p className="text-[13px] text-[#707776] font-medium leading-[1.5] mt-1.5">
                    Enter your new account password below to regain full access to your account.
                  </p>
                </div>

                <form className="flex flex-col gap-3.5" onSubmit={handleSubmit} noValidate>
                  {error && (
                    <div
                      className="text-[#C95F50] bg-[#FDF4F3] border border-[#C95F50]/25 py-2.5 px-3.5 rounded-[10px] text-xs font-semibold leading-[1.4] flex flex-col gap-1 text-left"
                      role="alert"
                    >
                      <div className="flex items-center gap-1.5">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <span>{error}</span>
                      </div>
                      <Link
                        to="/forgot-password"
                        className="text-[#123B3A] underline font-bold hover:text-[#C7A66A] ml-5"
                      >
                        Request a new reset link
                      </Link>
                    </div>
                  )}

                  {/* NEW PASSWORD */}
                  <div className="relative w-full">
                    <input
                      className="w-full h-12 pl-4 pr-12 bg-[#F7F6F2] border border-[#DDE9E4] rounded-xl outline-none text-[13.5px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] hover:border-[#cbd8d3] focus:bg-white focus:border-[#123B3A] focus:ring-3 focus:ring-[#123B3A]/15"
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      placeholder="New password (min 6 characters)"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (error) setError("");
                      }}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 bg-transparent border-none text-[#707776] cursor-pointer hover:text-[#123B3A]"
                      type="button"
                      onClick={() => setShowNewPassword((s) => !s)}
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                  </div>

                  {/* CONFIRM PASSWORD */}
                  <div className="relative w-full">
                    <input
                      className="w-full h-12 pl-4 pr-12 bg-[#F7F6F2] border border-[#DDE9E4] rounded-xl outline-none text-[13.5px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] hover:border-[#cbd8d3] focus:bg-white focus:border-[#123B3A] focus:ring-3 focus:ring-[#123B3A]/15"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError("");
                      }}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 bg-transparent border-none text-[#707776] cursor-pointer hover:text-[#123B3A]"
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                  </div>

                  <button
                    className="w-full h-12 bg-[#123B3A] border-none rounded-xl text-white text-[15px] font-bold cursor-pointer shadow-[0_4px_14px_rgba(18,59,58,0.22)] transition-all duration-200 mt-1 hover:bg-[#0D2D2C] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(18,59,58,0.32)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading ? "Updating Password..." : "Update Password"}
                  </button>
                </form>
              </>
            )}

            {/* NAVIGATION LINKS */}
            <div className="text-center mt-5 text-[12.5px] text-[#707776]">
              Remember your password?{" "}
              <Link
                to="/login"
                className="text-[#123B3A] font-bold no-underline transition-colors duration-200 hover:text-[#C7A66A] hover:underline"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
