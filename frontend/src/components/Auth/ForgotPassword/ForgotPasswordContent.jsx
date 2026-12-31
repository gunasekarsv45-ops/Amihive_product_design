import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { AuthBanner } from "../Universal";

export default function ForgotPasswordContent() {
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [resendNotice, setResendNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Manage 60-second cooldown timer between password reset email requests
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  /**
   * Endpoint 1: POST /api/users/forgot-password
   * Sends reset link to email.
   * Uses AuthContext.forgotPassword with .then(), .catch(), .finally()
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    setError("");
    setResendNotice("");
    setIsLoading(true);

    forgotPassword(cleanEmail)
      .then(() => {
        setIsSubmitted(true);
        setCooldown(60);
      })
      .catch((err) => {
        setError(err?.message || "Unable to send reset link. Please try again.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  /**
   * Resend handler for Endpoint 1: POST /api/users/forgot-password
   * Uses .then(), .catch(), .finally()
   */
  const handleResend = () => {
    if (isLoading || cooldown > 0) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    setError("");
    setResendNotice("");
    setIsLoading(true);

    forgotPassword(cleanEmail)
      .then(() => {
        setCooldown(60);
        setResendNotice("If an account exists for this email, a new reset link has been sent.");
      })
      .catch((err) => {
        setError(err?.message || "Unable to resend reset link. Please try again.");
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
            {!isSubmitted ? (
              <>
                <div className="text-center mb-4 sm:mb-4.5">
                  <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#171B1B] tracking-[-0.5px]">
                    Forgot Password
                  </h1>
                  <p className="text-[13px] text-[#707776] font-medium leading-[1.5] mt-1.5">
                    Enter your registered email address and we'll send you secure instructions to reset your account password.
                  </p>
                </div>

                <form className="flex flex-col gap-3.5" onSubmit={handleSubmit} noValidate>
                  {error && (
                    <div
                      className="text-[#C95F50] bg-[#FDF4F3] border border-[#C95F50]/25 py-2.5 px-3.5 rounded-[10px] text-xs font-semibold leading-[1.4] flex items-center gap-1.5"
                      role="alert"
                    >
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
                  )}

                  <div className="relative w-full">
                    <input
                      className="w-full h-12 px-4 bg-[#F7F6F2] border border-[#DDE9E4] rounded-xl outline-none text-[13.5px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] hover:border-[#cbd8d3] focus:bg-white focus:border-[#123B3A] focus:ring-3 focus:ring-[#123B3A]/15"
                      type="email"
                      name="email"
                      placeholder="Registered Email address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                      }}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <button
                    className="w-full h-12 bg-[#123B3A] border-none rounded-xl text-white text-[15px] font-bold cursor-pointer shadow-[0_4px_14px_rgba(18,59,58,0.22)] transition-all duration-200 mt-1 hover:bg-[#0D2D2C] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(18,59,58,0.32)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending Instructions..." : "Send Reset Link"}
                  </button>
                </form>
              </>
            ) : (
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
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>
                <div className="text-[17px] font-extrabold text-[#123B3A] mb-1.5">
                  Check Your Inbox
                </div>
                <div className="text-[13px] text-[#707776] leading-[1.55] mb-3.5">
                  If an account exists for <strong>{email}</strong>, we have sent a reset link. Please check your inbox and spam folder.
                </div>

                {resendNotice && (
                  <div className="text-[12px] text-[#123B3A] bg-[#E2EBE8] border border-[#B7D6CE] py-1.5 px-3 rounded-lg text-center mb-3">
                    {resendNotice}
                  </div>
                )}

                {error && (
                  <div
                    className="text-[#C95F50] bg-[#FDF4F3] border border-[#C95F50]/25 py-2 px-3 rounded-[10px] text-xs font-semibold leading-[1.4] text-center mb-3"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  className="bg-transparent border-0 text-[#123B3A] font-bold text-[12.5px] underline cursor-pointer p-0 hover:text-[#C7A66A] disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline"
                  onClick={handleResend}
                  disabled={isLoading || cooldown > 0}
                >
                  {isLoading
                    ? "Sending Instructions..."
                    : cooldown > 0
                    ? `Resend link available in ${cooldown}s`
                    : "Didn't receive email? Click to resend"}
                </button>
              </div>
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
