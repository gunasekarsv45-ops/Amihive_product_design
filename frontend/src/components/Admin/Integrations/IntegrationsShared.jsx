import React from "react";
import {
  FiCheck,
  FiPackage,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import {
  SiFacebook,
  SiGoogleanalytics,
  SiMailchimp,
  SiRazorpay,
  SiShopify,
  SiWhatsapp,
} from "react-icons/si";

export const integrationsCss = "";

export const initialIntegrations = [];

export const categoryDistribution = [];

export const recentSyncs = [];

export const syncTotal = [];
export const syncSuccess = [];
export const syncFailed = [];

export function IntegrationBrandIcon({ brand }) {
  const map = {
    shopify: [SiShopify, "#63b54b"],
    razorpay: [SiRazorpay, "#1266eb"],
    mailchimp: [SiMailchimp, "#1d1d1d"],
    google: [SiGoogleanalytics, "#f59e0b"],
    whatsapp: [SiWhatsapp, "#25d366"],
    facebook: [SiFacebook, "#1877f2"],
  };

  if (brand === "shiprocket") {
    return <FiPackage color="#6a3df0" style={{ display: "block", margin: "auto" }} />;
  }

  const [Icon, color] = map[brand] || [FiPackage, "#4c5b73"];
  return <Icon color={color} style={{ display: "block", margin: "auto" }} />;
}

export function categoryClass(category) {
  const cat = String(category || "").toLowerCase();
  if (cat.includes("ecommerce") || cat.includes("e-commerce")) {
    return "bg-[#e6f9f3] text-[#0d9488] border border-[#b2f0db]";
  }
  if (cat.includes("payment")) {
    return "bg-[#f3e8ff] text-[#7c3aed] border border-[#ddd6fe]";
  }
  if (cat.includes("shipping")) {
    return "bg-[#e0f2fe] text-[#0284c7] border border-[#bae6fd]";
  }
  if (cat.includes("marketing")) {
    return "bg-[#fef3c7] text-[#d97706] border border-[#fde68a]";
  }
  if (cat.includes("analytics")) {
    return "bg-[#e0e7ff] text-[#4338ca] border border-[#c7d2fe]";
  }
  if (cat.includes("communication")) {
    return "bg-[#fce7f3] text-[#db2777] border border-[#fbcfe8]";
  }
  if (cat.includes("advertising")) {
    return "bg-[#ffedd5] text-[#ea580c] border border-[#fed7aa]";
  }
  return "bg-[#f1f5f9] text-[#475569] border border-[#e2e8f0]";
}

export function buildPath(values, width, height, padX = 30, padY = 18) {
  if (!values || values.length === 0) return "";
  if (values.length === 1) return `M ${padX} ${height / 2} L ${width - padX} ${height / 2}`;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => ({
    x: padX + (index / (values.length - 1)) * (width - padX * 2),
    y: padY + (1 - (value - min) / span) * (height - padY * 2),
  }));

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    const cx = (current.x + next.x) / 2;
    path += ` C ${cx} ${current.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
  }
  return path;
}

export function IntegrationTableStatus({ status }) {
  const s = String(status || "").toLowerCase();
  const colorCls =
    s === "active"
      ? "bg-[#ddf7e6] text-[#159543]"
      : s === "inactive"
      ? "bg-[#fff0df] text-[#e06b11]"
      : "bg-[#ffe5e8] text-[#dd3941]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[10.5px] font-bold ${colorCls}`}
    >
      <i className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function SyncTime({ primary, secondary, retry = false }) {
  return (
    <div className="leading-tight">
      <strong
        className={`block text-[11.5px] font-semibold ${
          retry ? "text-[#d83d47]" : "text-[#1f2942]"
        }`}
      >
        {primary}
      </strong>
      {secondary && (
        <small className="block mt-0.5 text-[#68738a] text-[10px] font-medium">
          {secondary}
        </small>
      )}
    </div>
  );
}

export function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] max-md:grid-cols-[95px_minmax(0,1fr)] gap-3 max-md:gap-2 items-start">
      <span className="text-[#5a6680] text-[11.5px] font-semibold">{label}</span>
      <div className="text-[#26324d] text-[11.5px] leading-[1.55] break-words min-w-0">
        {children}
      </div>
    </div>
  );
}

export function FormField({ label, full = false, children }) {
  return (
    <label className={`grid gap-1.5 ${full ? "col-span-2 max-md:col-span-1" : ""}`}>
      <span className="text-[11.5px] font-bold text-[#10172f]">{label}</span>
      {children}
    </label>
  );
}
