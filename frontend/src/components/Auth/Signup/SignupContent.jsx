import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { MasterDropdown, TermsModal } from "../../Customer/Universal";
import { AuthBanner, EyeIcon, EyeOffIcon, GoogleIcon } from "../Universal";

/* ------------------------------------------------------------------ */
/* VALIDATION RULES (same rules as the backend)                        */
/* ------------------------------------------------------------------ */

const COUNTRY_RULES = {
  "+91": {
    digits: 10,
    pattern: /^[6-9][0-9]{9}$/,
    message: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.",
  },
  "+1": {
    digits: 10,
    pattern: /^[2-9][0-9]{9}$/,
    message: "Enter a valid 10-digit mobile number.",
  },
  "+44": {
    digits: 10,
    pattern: /^[0-9]{10}$/,
    message: "Enter a valid 10-digit mobile number.",
  },
  "+61": {
    digits: 9,
    pattern: /^[0-9]{9}$/,
    message: "Enter a valid 9-digit mobile number.",
  },
  "+971": {
    digits: 9,
    pattern: /^[0-9]{9}$/,
    message: "Enter a valid 9-digit mobile number.",
  },
};

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const NAME_PATTERN = /^\p{L}[\p{L} .'-]*$/u;

const PASSWORD_RULES = [
  { key: "length", label: "8+ characters", test: (p) => p.length >= 8 },
  { key: "upper", label: "Uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { key: "lower", label: "Lowercase letter", test: (p) => /[a-z]/.test(p) },
  { key: "number", label: "Number", test: (p) => /[0-9]/.test(p) },
  { key: "special", label: "Special character", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

function validateName(value) {
  const name = value.trim();
  if (!name) return "Full name is required.";
  if (name.length < 2) return "Name must be at least 2 characters.";
  if (name.length > 100) return "Name must be 100 characters or fewer.";
  if (!NAME_PATTERN.test(name)) {
    return "Name can contain only letters, spaces, dots, apostrophes and hyphens.";
  }
  return "";
}

function validateMobile(countryCode, value) {
  const mobile = value.trim();
  if (!mobile) return "Mobile number is required.";
  const rule = COUNTRY_RULES[countryCode];
  if (!rule) return "";
  if (mobile.length !== rule.digits || !rule.pattern.test(mobile)) return rule.message;
  return "";
}

function validateEmail(value) {
  const email = value.trim();
  if (!email) return "Email address is required.";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }
  return "";
}

function validatePassword(value) {
  const password = value.trim();
  if (!password) return "Password is required.";
  if (!PASSWORD_RULES.every((rule) => rule.test(password))) {
    return "Password does not meet all the requirements.";
  }
  return "";
}

function validateConfirm(password, confirm) {
  if (!confirm.trim()) return "Please re-enter your password.";
  if (password.trim() !== confirm.trim()) return "Passwords do not match.";
  return "";
}

const VALIDATORS = {
  fullName: (d) => validateName(d.fullName),
  mobile: (d) => validateMobile(d.countryCode, d.mobile),
  email: (d) => validateEmail(d.email),
  password: (d) => validatePassword(d.password),
  confirmPassword: (d) => validateConfirm(d.password, d.confirmPassword),
};

const FIELD_NAMES = Object.keys(VALIDATORS);

/* ------------------------------------------------------------------ */
/* SMALL UI HELPERS                                                    */
/* ------------------------------------------------------------------ */

const INPUT_BASE =
  "w-full h-11 bg-[#F7F6F2] border rounded-xl outline-none text-[13px] font-medium text-[#171B1B] transition-all duration-200 placeholder:text-[#707776] hover:bg-[#f0eee8] focus:bg-white focus:ring-3";

function inputClass(hasError, padding = "px-4") {
  const state = hasError
    ? "border-[#C95F50] focus:border-[#C95F50] focus:ring-[#C95F50]/15"
    : "border-[#DDE9E4] hover:border-[#cbd8d3] focus:border-[#123B3A] focus:ring-[#123B3A]/15";
  return `${INPUT_BASE} ${padding} ${state}`;
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 ml-1 text-[11.5px] font-semibold text-[#C95F50] leading-[1.35]" role="alert">
      {message}
    </p>
  );
}

function PasswordChecklist({ password }) {
  const value = password.trim();
  return (
    <div className="mt-1.5 ml-1 flex flex-wrap gap-x-3 gap-y-0.5">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        return (
          <span
            key={rule.key}
            className={`text-[11px] font-semibold ${met ? "text-[#2F7D5B]" : "text-[#707776]"}`}
          >
            {met ? "✓" : "○"} {rule.label}
          </span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* COMPONENT                                                           */
/* ------------------------------------------------------------------ */

export default function SignupContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    countryCode: "+91",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Re-validate the given fields (only the ones the user has already touched). */
  const revalidateTouched = (next, fields) => {
    setFieldErrors((prev) => {
      const updated = { ...prev };
      fields.forEach((key) => {
        if (touched[key]) updated[key] = VALIDATORS[key](next);
      });
      return updated;
    });
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: VALIDATORS[name](formData) }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };

    setFormData(next);
    setError("");

    // The confirm field depends on the password field
    revalidateTouched(next, name === "password" ? ["password", "confirmPassword"] : [name]);
  };

  const handleMobileChange = (e) => {
    const rule = COUNTRY_RULES[formData.countryCode];
    const maxDigits = rule ? rule.digits : 15;
    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, maxDigits);
    const next = { ...formData, mobile: value };

    setFormData(next);
    setError("");
    revalidateTouched(next, ["mobile"]);
  };

  const handleCountryChange = (val) => {
    const rule = COUNTRY_RULES[val];
    const maxDigits = rule ? rule.digits : 15;
    const next = {
      ...formData,
      countryCode: val,
      mobile: formData.mobile.slice(0, maxDigits),
    };

    setFormData(next);
    setError("");
    revalidateTouched(next, ["mobile"]);
  };

  /**
   * Endpoint 1: POST /api/users
   * Creates new customer account via AuthContext.signup using .then(), .catch(), .finally()
   * Maps fullName -> name, joins countryCode + mobile WITHOUT a space (+919524414041).
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Validate every field and show all messages at once
    const allErrors = {};
    FIELD_NAMES.forEach((key) => {
      allErrors[key] = VALIDATORS[key](formData);
    });

    setFieldErrors(allErrors);
    setTouched(FIELD_NAMES.reduce((acc, key) => ({ ...acc, [key]: true }), {}));

    if (FIELD_NAMES.some((key) => allErrors[key])) {
      setError("Please correct the highlighted fields.");
      return;
    }

    if (!agreeTerms) {
      setError("You must agree to the Terms & Conditions to create an account.");
      return;
    }

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPassword = formData.password.trim();
    const fullMobile = `${formData.countryCode}${formData.mobile.trim()}`;

    setError("");
    setIsSubmitting(true);

    signup({
      name: trimmedName,
      email: trimmedEmail,
      mobile: fullMobile,
      password: trimmedPassword,
    })
      .then(() => {
        navigate(
          { pathname: "/login", search: location.search },
          {
            state: {
              registeredEmail: trimmedEmail,
              successMessage: "Account created successfully! Please sign in.",
              from: location.state?.from,
              message: location.state?.message,
            },
            replace: true,
          }
        );
      })
      .catch((err) => {
        setError(err?.message || "Failed to create account");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const mobileRule = COUNTRY_RULES[formData.countryCode];

  return (
    <>
      <div className="w-full max-w-full min-h-screen min-h-[100dvh] p-3 sm:p-4 flex flex-col justify-center items-center mx-auto bg-[#F7F6F2] overflow-x-hidden relative font-['Manrope',sans-serif] text-[#171B1B]">
        <div className="w-full max-w-[480px] lg:max-w-[1020px] mx-auto grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[20px] sm:rounded-[24px] lg:rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(18,59,58,0.08)] border border-[#DDE9E4]">
          {/* LEFT PANEL */}
          <AuthBanner placement="Sign Up" storageKey="amihive_auth_banner_signup" />

          {/* RIGHT PANEL */}
          <div className="py-6 px-4 sm:py-7 sm:px-6 md:py-6 md:px-8 flex items-center justify-center min-w-0">
            <div className="w-full max-w-[380px] mx-auto">
              {/* HEADING */}
              <div className="text-center mb-3.5 sm:mb-4">
                <h1 className="text-[22px] sm:text-[24px] font-extrabold text-[#171B1B] tracking-[-0.5px]">
                  Create Account
                </h1>
              </div>

              {/* FORM */}
              <form className="flex flex-col gap-2.5 sm:gap-3" onSubmit={handleSubmit} noValidate>
                {/* FULL NAME */}
                <div className="w-full">
                  <input
                    className={inputClass(Boolean(fieldErrors.fullName))}
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={handleChange}
                    onBlur={() => handleBlur("fullName")}
                    autoComplete="name"
                    maxLength={100}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                  />
                  <FieldError message={fieldErrors.fullName} />
                </div>

                {/* MOBILE */}
                <div className="w-full">
                  <div className="flex gap-2 w-full">
                    <div className="w-[108px] shrink-0">
                      <MasterDropdown
                        options={[
                          { value: "+91", label: "+91 (IN)" },
                          { value: "+1", label: "+1 (US)" },
                          { value: "+44", label: "+44 (UK)" },
                          { value: "+61", label: "+61 (AU)" },
                          { value: "+971", label: "+971 (AE)" },
                        ]}
                        value={formData.countryCode}
                        onChange={handleCountryChange}
                        fullWidth
                        className="w-full shrink-0 [&_.master-dropdown-trigger]:!w-full [&_.master-dropdown-trigger]:!h-[44px] [&_.master-dropdown-trigger]:!bg-[#F7F6F2] [&_.master-dropdown-trigger]:!border-[#DDE9E4] [&_.master-dropdown-trigger]:!rounded-xl [&_.master-dropdown-trigger]:!px-2.5 [&_.master-dropdown-trigger]:!text-[12.5px] [&_.master-dropdown-trigger]:!font-semibold [&_.master-dropdown-trigger]:!text-[#171B1B] [&_.master-dropdown-trigger]:!justify-between [&_.master-dropdown-trigger:hover]:!bg-[#f0eee8] [&_.master-dropdown-trigger:hover]:!border-[#cbd8d3] [&_.master-dropdown-trigger.open]:!bg-white [&_.master-dropdown-trigger.open]:!border-[#123B3A] [&_.master-dropdown-trigger.open]:!shadow-[0_0_0_3px_rgba(18,59,58,0.14)] [&_.master-dropdown-label]:!text-[12.5px] [&_.master-dropdown-label]:!font-semibold [&_.master-dropdown-label]:!text-[#171B1B] [&_.master-dropdown-arrow]:!w-[9px] [&_.master-dropdown-arrow]:!h-[9px] [&_.master-dropdown-arrow]:!fill-[#707776] [&_.master-dropdown-menu]:!w-full [&_.master-dropdown-menu]:!min-w-full [&_.master-dropdown-menu]:!rounded-xl [&_.master-dropdown-menu]:!border-[#DDE9E4] [&_.master-dropdown-menu]:!shadow-[0_12px_32px_rgba(18,59,58,0.16)] [&_.master-dropdown-menu]:!p-1 [&_.master-dropdown-menu]:!bg-white [&_.master-dropdown-option]:!bg-transparent [&_.master-dropdown-option]:!text-[12.5px] [&_.master-dropdown-option]:!font-semibold [&_.master-dropdown-option]:!text-[#171B1B] [&_.master-dropdown-option]:!rounded-lg [&_.master-dropdown-option]:!py-2 [&_.master-dropdown-option]:!px-2.5 [&_.master-dropdown-option:hover]:!bg-[#DDE9E4] [&_.master-dropdown-option:hover]:!text-[#123B3A] [&_.master-dropdown-option.selected]:!bg-[#123B3A] [&_.master-dropdown-option.selected]:!text-white [&_.master-dropdown-option.selected]:!font-bold [&_.master-dropdown-option.selected:hover]:!bg-[#0D2D2C]"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <input
                        className={inputClass(Boolean(fieldErrors.mobile))}
                        type="tel"
                        inputMode="numeric"
                        name="mobile"
                        placeholder="Mobile Number"
                        value={formData.mobile}
                        maxLength={mobileRule ? mobileRule.digits : 15}
                        onChange={handleMobileChange}
                        onBlur={() => handleBlur("mobile")}
                        autoComplete="tel-national"
                        aria-invalid={Boolean(fieldErrors.mobile)}
                      />
                    </div>
                  </div>
                  <FieldError message={fieldErrors.mobile} />
                </div>

                {/* EMAIL */}
                <div className="w-full">
                  <input
                    className={inputClass(Boolean(fieldErrors.email))}
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur("email")}
                    autoComplete="email"
                    maxLength={254}
                    aria-invalid={Boolean(fieldErrors.email)}
                  />
                  <FieldError message={fieldErrors.email} />
                </div>

                {/* PASSWORD */}
                <div className="w-full">
                  <div className="relative w-full">
                    <input
                      className={inputClass(Boolean(fieldErrors.password), "pl-4 pr-12")}
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Set Password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={() => handleBlur("password")}
                      autoComplete="new-password"
                      maxLength={64}
                      aria-invalid={Boolean(fieldErrors.password)}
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
                  {formData.password ? (
                    <PasswordChecklist password={formData.password} />
                  ) : (
                    <FieldError message={fieldErrors.password} />
                  )}
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="w-full">
                  <div className="relative w-full">
                    <input
                      className={inputClass(Boolean(fieldErrors.confirmPassword), "pl-4 pr-12")}
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Re-enter Password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={() => handleBlur("confirmPassword")}
                      autoComplete="new-password"
                      maxLength={64}
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    />
                    <button
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 bg-transparent border-none text-[#707776] cursor-pointer hover:text-[#123B3A]"
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                  </div>
                  <FieldError message={fieldErrors.confirmPassword} />
                </div>

                <div className="flex items-center justify-between gap-2.5 mt-0.5 mb-0.5 text-[12px]">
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
                    className="bg-transparent border-none p-0 text-[12px] font-bold text-[#C7A66A] cursor-pointer underline transition-colors duration-200 hover:text-[#B28E52] inline-flex items-center"
                    onClick={() => setShowTermsModal(true)}
                  >
                    View
                  </button>
                </div>

                {error && (
                  <div
                    className="flex items-center justify-between gap-2 text-[#C95F50] bg-[#FDF4F3] border border-[#C95F50]/25 py-2 px-3 rounded-[10px] text-xs font-semibold leading-[1.4]"
                    role="alert"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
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
                    {error.toLowerCase().includes("already registered") && (
                      <Link
                        to={{ pathname: "/login", search: location.search }}
                        state={{ ...location.state, registeredEmail: formData.email.trim() }}
                        className="text-[#123B3A] underline font-bold text-[11.5px] shrink-0 hover:text-[#0D2D2C]"
                      >
                        Sign In
                      </Link>
                    )}
                  </div>
                )}

                <button
                  className="w-full h-11 bg-[#123B3A] border-none rounded-xl text-white text-[14.5px] font-bold cursor-pointer shadow-[0_4px_14px_rgba(18,59,58,0.22)] transition-all duration-200 mt-0.5 hover:bg-[#0D2D2C] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(18,59,58,0.32)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? "Creating account..." : "Create Account"}
                </button>
              </form>

              {/* SOCIAL SIGNUP */}
              <div className="flex items-center gap-3.5 my-3.5 text-[#707776] text-[11.5px] before:flex-1 before:h-px before:bg-[#DDE9E4] after:flex-1 after:h-px after:bg-[#DDE9E4]">
                Or sign up with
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

              {/* LOGIN LINK */}
              <div className="text-center mt-3.5 text-[12.5px] text-[#707776]">
                Already have an account?{" "}
                <Link
                  to={{ pathname: "/login", search: location.search }}
                  state={location.state}
                  className="text-[#123B3A] font-bold no-underline transition-colors duration-200 hover:text-[#C7A66A] hover:underline"
                >
                  Login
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