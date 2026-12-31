import React from "react";
import AnimatedToggle from "../Universal/AnimatedToggle";
import {
  FiBell,
  FiCode,
  FiDatabase,
  FiPackage,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiUsers,
} from "react-icons/fi";

export const settingsCss = "";

export const tabs = [
  { id: "general", label: "General", icon: FiSettings },
  { id: "store", label: "Store", icon: FiShoppingBag },
  { id: "payments", label: "Payments", icon: FiDatabase },
  { id: "shipping", label: "Shipping", icon: FiTruck },
  { id: "tax", label: "Tax", icon: FiTag },
  { id: "notifications", label: "Notifications", icon: FiBell },
  { id: "users", label: "Users & Roles", icon: FiUsers },
  { id: "security", label: "Security", icon: FiShield },
  { id: "integrations", label: "Integrations", icon: FiPackage },
  { id: "api", label: "API", icon: FiCode },
];

export const initialSettings = {
  storeName: "",
  supportEmail: "",
  phone: "",
  businessType: "",
  currency: "",
  timezone: "",
  dateFormat: "",
  timeFormat: "",
  description: "",
  storeMode: "Live",
  maintenanceMode: false,
  publicVisibility: false,
  productReviews: false,
  guestCheckout: false,
  wishlist: false,
  defaultLanguage: "",
  country: "",
  defaultTaxRate: "",
  shippingRate: "",
  freeShippingThreshold: "",
  orderEmail: false,
  promoEmail: false,
  pushNotifications: false,
  twoFactor: false,
  sessionTimeout: "",
  allowAdminInvites: false,
  razorpayEnabled: false,
  codEnabled: false,
  stripeEnabled: false,
  autoRefunds: false,
  shiprocketEnabled: false,
  delhiveryEnabled: false,
  pricesIncludeTax: false,
  gstInvoice: false,
  razorpayIntegration: false,
  shiprocketIntegration: false,
  gaIntegration: false,
};

export function FaviconMark({ size = 38 }) {
  return (
    <svg
      style={{ width: size, height: size }}
      viewBox="0 0 64 64"
      aria-label="Amihive Favicon"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="14" fill="#123B3A" />
      <path
        fill="#C7A66A"
        fillRule="evenodd"
        d="M32 12 L48 52 H41 L37.5 42 H26.5 L23 52 H16 Z M28.8 36 L32 27.5 L35.2 36 Z"
      />
    </svg>
  );
}

export function StoreLogoMark({ size = 64 }) {
  return (
    <svg
      style={{ width: size, height: size }}
      viewBox="0 0 512 512"
      aria-label="Amihive Store Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="sharedBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#144342" />
          <stop offset="50%" stopColor="#123B3A" />
          <stop offset="100%" stopColor="#0B2625" />
        </linearGradient>
        <linearGradient id="sharedGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5C78A" />
          <stop offset="50%" stopColor="#C7A66A" />
          <stop offset="100%" stopColor="#A8874B" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="104" fill="url(#sharedBgGrad)" />
      <rect
        width="504"
        height="504"
        x="4"
        y="4"
        rx="100"
        fill="none"
        stroke="url(#sharedGoldGrad)"
        strokeWidth="3"
        strokeOpacity="0.35"
      />
      <path
        fill="url(#sharedGoldGrad)"
        fillRule="evenodd"
        d="M256 92 L364 332 H316 L292 272 H220 L196 332 H148 Z M235 236 L256 182 L277 236 Z"
      />
      <text
        x="262"
        y="398"
        textAnchor="middle"
        fontFamily="'Manrope', -apple-system, sans-serif"
        fontSize="46"
        fontWeight="800"
        letterSpacing="10"
        fill="#FFFFFF"
      >
        AMIHIVE
      </text>
      <text
        x="260"
        y="438"
        textAnchor="middle"
        fontFamily="'Manrope', -apple-system, sans-serif"
        fontSize="16"
        fontWeight="700"
        letterSpacing="7"
        fill="#C7A66A"
      >
        OFFICIAL STORE
      </text>
    </svg>
  );
}

export function AmihiveMark({ color = "currentColor", size = 42 }) {
  return (
    <svg style={{ width: size, height: size }} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 3 41 12.6v22.8L24 45 7 35.4V12.6L24 3Z" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="m7.7 13 16.3 9.2L40.3 13M24 22.2V44M15 17.1v10.4l9 5.2 9-5.2V17.1M15 27.5l9-5.3 9 5.3" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16.1" cy="17.4" r="1.7" fill={color} />
      <circle cx="31.9" cy="17.4" r="1.7" fill={color} />
      <circle cx="24" cy="32.5" r="1.7" fill={color} />
    </svg>
  );
}

export function Field({ label, required = false, full = false, children }) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? "col-span-2 max-sm:col-span-1" : ""}`}>
      <label className="text-[#171B1B] text-[13.5px] font-bold tracking-[-0.005em]">
        {label}
        {required && <span className="text-[#C95F50] font-semibold"> *</span>}
      </label>
      {children}
    </div>
  );
}

export function YesNoRadio({ checked, onChange, label, disabled = false }) {
  return (
    <div className="inline-flex items-center gap-4 select-none shrink-0" role="radiogroup" aria-label={label}>
      <label className="inline-flex items-center gap-1.5 cursor-pointer text-[13.5px] font-semibold text-[#171B1B]">
        <input
          type="radio"
          name={label}
          checked={checked === true}
          onChange={() => onChange(true)}
          disabled={disabled}
          className="sr-only"
        />
        <span
          className={`relative w-4 h-4 border-[1.5px] rounded-full bg-white transition-all shrink-0 ${
            checked === true ? "border-[#123B3A]" : "border-[#DDE9E4]"
          }`}
        >
          <span
            className={`absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-[#123B3A] -translate-x-1/2 -translate-y-1/2 transition-transform ${
              checked === true ? "scale-100" : "scale-0"
            }`}
          />
        </span>
        <span>Yes</span>
      </label>
      <label className="inline-flex items-center gap-1.5 cursor-pointer text-[13.5px] font-semibold text-[#171B1B]">
        <input
          type="radio"
          name={label}
          checked={checked === false}
          onChange={() => onChange(false)}
          disabled={disabled}
          className="sr-only"
        />
        <span
          className={`relative w-4 h-4 border-[1.5px] rounded-full bg-white transition-all shrink-0 ${
            checked === false ? "border-[#123B3A]" : "border-[#DDE9E4]"
          }`}
        >
          <span
            className={`absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-[#123B3A] -translate-x-1/2 -translate-y-1/2 transition-transform ${
              checked === false ? "scale-100" : "scale-0"
            }`}
          />
        </span>
        <span>No</span>
      </label>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return <AnimatedToggle checked={checked} onChange={onChange} label={label} />;
}

export function StatusRow({ title, description, children }) {
  return (
    <div className="min-h-[56px] py-2.5 border-b border-[#E8EFEA] last:border-b-0 flex items-center justify-between gap-4 max-sm:flex-wrap">
      <div className="min-w-0">
        <strong className="block text-sm font-bold tracking-[-0.005em] text-[#171B1B]">{title}</strong>
        <span className="block mt-0.5 text-[#707776] text-[13px] leading-[19px] font-normal">{description}</span>
      </div>
      {children}
    </div>
  );
}

export function SettingLine({ title, description, children }) {
  return (
    <StatusRow title={title} description={description}>
      {children}
    </StatusRow>
  );
}

export function GenericSettingsCard({ title, children }) {
  return (
    <section className="p-5 bg-white border border-[#DDE9E4] rounded-[14px] shadow-[0_4px_14px_rgba(18,59,58,0.04)]">
      <h3 className="m-0 mb-4 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">{title}</h3>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}
