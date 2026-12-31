import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { TermsModal } from "../../Customer/Universal";
import { AuthBanner, EyeIcon, EyeOffIcon, GoogleIcon } from "../Universal";
import { cartService } from "../../../services/Customer/cartService";
import { wishlistService } from "../../../services/Customer/wishlistService";
import { syncGuestDataToServer } from "../../../utils/guestStorage";

export default function LoginContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: location.state?.registeredEmail || "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  /**
   * Endpoint 1: POST /api/users/login
   * Endpoint 2: GET /api/users/me
   * Handled through AuthContext.login using .then(), .catch(), .finally()
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = formData.email.trim();
    const trimmedPassword = formData.password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (!agreeTerms) {
      setError("You must agree to the Terms & Conditions to sign in.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    login({ email: trimmedEmail, password: trimmedPassword })
      .then(async (user) => {
        // Sync any items added while browsing as guest
        try {
          await syncGuestDataToServer({ cartService, wishlistService });
        } catch (e) {
          console.warn("Guest data sync error:", e);
        }

        const fallback =
          user?.role === "admin" || user?.role === "superadmin" || user?.role === "ADMIN" || user?.role === "STAFF"
            ? "/dashboard"
            : "/home";

        const searchParams = new URLSearchParams(location.search);
        const redirectParam = searchParams.get("redirect");

        let dest = fallback;
        if (redirectParam) {
          dest = redirectParam;
        } else if (location.state?.from) {
          const from = location.state.from;
          if (typeof from === "string") {
            dest = from;
          } else {
            dest = (from.pathname || "") + (from.search || "") + (from.hash || "");
          }
        }

        navigate(dest || fallback, { replace: true });
      })
      .catch((err) => {
        setError(err?.message || "Invalid credentials");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <>
      <div className="w-full max-w-full min-h-screen min-h-[100dvh] p-3 sm:p-4 flex flex-col justify-center items-center mx-auto bg-[#F7F6F2] overflow-x-hidden relative font-['Manrope',sans-serif] text-[#171B1B]">
        <div className="w-full max-w-[480px] lg:max-w-[1020px] mx-auto grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[20px] sm:rounded-[24px] lg:rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(18,59,58,0.08)] border border-[#DDE9E4]">
          {/* LEFT PANEL */}
          <AuthBanner placement="Sign In" storageKey="amihive_auth_banner_signin" />

          {/* RIGHT PANEL */}
          <div className="py-7 px-4 sm:py-9 sm:px-6 md:p-8 flex items-center justify-center min-w-0">
            <div className="w-full max-w-[380px] mx-auto">
              {/* HEADING */}
              <div className="text-center mb-4 sm:mb-4.5">
                <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#171B1B] tracking-[-0.5px]">
                  Welcome Back
                </h1>
              </div>

              {/* NOTICE / BANNER */}
              {(location.state?.message || new URLSearchParams(location.search).get("message")) && (
                <div className="mb-3.5 p-3 rounded-xl bg-[#123B3A]/10 border border-[#123B3A]/25 text-[#123B3A] text-xs font-semibold text-center animate-[fadeIn_.2s_ease-out]">
                  {location.state?.message || new URLSearchParams(location.search).get("message")}
                </div>
              )}
              {location.state?.successMessage && (
                <div className="mb-3.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center">
                  {location.state.successMessage}
                </div>
              )}

              {/* FORM */}
              <form className="flex flex-col gap-3.5" onSubmit={handleSubmit} noValidate>
                <div className="relative w-full">
                  <input
                    className="w-full h-12 px-4 bg-[#F7F6F2] border border-[#DDE9E4] rounded-xl outline-none text-[13.5px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] hover:border-[#cbd8d3] focus:bg-white focus:border-[#123B3A] focus:ring-3 focus:ring-[#123B3A]/15"
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>

                <div className="relative w-full">
                  <input
                    className="w-full h-12 pl-4 pr-12 bg-[#F7F6F2] border border-[#DDE9E4] rounded-xl outline-none text-[13.5px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] hover:border-[#cbd8d3] focus:bg-white focus:border-[#123B3A] focus:ring-3 focus:ring-[#123B3A]/15"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />

                  <button
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 bg-transparent border-none text-[#707776] cursor-pointer hover:text-[#123B3A]"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeIcon /> : <EyeOffIcon />}
                  </button>
                </div>

                <div className="flex justify-end -mt-0.5">
                  <Link
                    to="/forgot-password"
                    className="text-[12.5px] text-[#707776] font-medium no-underline transition-colors duration-200 hover:text-[#123B3A]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="flex items-center justify-between gap-2.5 mt-1.5 mb-1 text-[13px]">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#171B1B] select-none font-medium">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => {
                        setAgreeTerms(e.target.checked);
                        setError("");
                      }}
                      className="w-4 h-4 rounded accent-[#123B3A] cursor-pointer"
                    />
                    <span>I agree to Terms &amp; Conditions</span>
                  </label>
                  <button
                    type="button"
                    className="bg-transparent border-none p-0 text-[13px] font-bold text-[#C7A66A] cursor-pointer underline transition-colors duration-200 hover:text-[#B28E52] inline-flex items-center"
                    onClick={() => setShowTermsModal(true)}
                  >
                    View
                  </button>
                </div>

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

                <button
                  className="w-full h-12 bg-[#123B3A] border-none rounded-xl text-white text-[15px] font-bold cursor-pointer shadow-[0_4px_14px_rgba(18,59,58,0.22)] transition-all duration-200 mt-1 hover:bg-[#0D2D2C] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(18,59,58,0.32)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? "Signing in..." : "Sign In"}
                </button>
              </form>

              {/* SOCIAL LOGIN */}
              <div className="flex items-center gap-3.5 my-5 text-[#707776] text-[11.5px] before:flex-1 before:h-px before:bg-[#DDE9E4] after:flex-1 after:h-px after:bg-[#DDE9E4]">
                Or continue with
              </div>

              <div className="w-full">
                <button
                  type="button"
                  className="w-full h-10 sm:h-11 border border-[#DDE9E4] rounded-xl bg-white flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] font-semibold text-[#171B1B] cursor-pointer transition-all duration-200 hover:bg-[#F7F6F2] hover:border-[#123B3A] hover:-translate-y-0.5"
                  onClick={() => setError("Google sign-in is not available yet.")}
                >
                  <GoogleIcon />
                  Google
                </button>
              </div>

              {/* SIGNUP LINK */}
              <div className="text-center mt-5 text-[12.5px] text-[#707776]">
                Don't have an account?{" "}
                <Link
                  to={{ pathname: "/signup", search: location.search }}
                  state={location.state}
                  className="text-[#123B3A] font-bold no-underline transition-colors duration-200 hover:text-[#C7A66A] hover:underline"
                >
                  Signup
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={() => {
          setAgreeTerms(true);
          setError("");
          setShowTermsModal(false);
        }}
        onDecline={() => {
          setShowTermsModal(false);
        }}
      />
    </>
  );
}
