import React from "react";
import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiCheck,
  FiCreditCard,
  FiEdit2,
  FiFileText,
  FiHeadphones,
  FiHome,
  FiImage,
  FiLock,
  FiPackage,
  FiPlus,
  FiRotateCcw,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiTag,
  FiUser,
  FiUserCheck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import {
  RiBarChartBoxLine,
  RiCustomerService2Line,
  RiMoneyDollarCircleLine,
  RiPencilRuler2Line,
  RiShieldUserLine,
  RiVipCrownLine,
} from "react-icons/ri";

export const rolesCss = "";

export const availablePages = [
  { id: "Dashboard", name: "Dashboard", group: "Overview", icon: FiHome, path: "/dashboard", description: "Main KPI overview and store metrics" },
  { id: "Orders", name: "Orders", group: "Orders", icon: FiShoppingBag, path: "/orders", description: "Order processing, tracking, and details" },
  { id: "Returns", name: "Returns", group: "Orders", icon: FiRotateCcw, path: "/returns", description: "Return requests, pickups, and refund processing" },
  { id: "Products", name: "Products", group: "Products", icon: FiPackage, path: "/products", description: "Catalog items, pricing, categories, and variants" },
  { id: "Inventory", name: "Inventory", group: "Products", icon: FiBox, path: "/inventory", description: "Stock levels, warehouses, and low-stock alerts" },
  { id: "Customers", name: "Customers", group: "Customers", icon: FiUsers, path: "/customers", description: "Customer database, profiles, and order history" },
  { id: "Segments", name: "Segments", group: "Customers", icon: FiUser, path: "/segments", description: "Customer segmentation and audience groups" },
  { id: "Banners", name: "Banners", group: "Marketing", icon: FiImage, path: "/banners", description: "Promotional hero banners and campaign visuals" },
  { id: "Coupons", name: "Coupons", group: "Marketing", icon: FiTag, path: "/coupons", description: "Discount codes, limits, and coupon rules" },
  { id: "Reviews", name: "Reviews", group: "Marketing", icon: FiStar, path: "/reviews", description: "Customer ratings, feedback, and moderation" },
  { id: "Payments", name: "Payments", group: "Finance", icon: FiCreditCard, path: "/payments", description: "Payment transactions, refunds, and gateways" },
  { id: "Analytics", name: "Analytics & Reports", group: "Finance", icon: FiBarChart2, path: "/analytics", description: "Revenue charts, sales analytics, and reports" },
  { id: "Admin Users", name: "Admin Users", group: "User Management", icon: FiUsers, path: "/admin-users", description: "Staff accounts, logins, and status" },
  { id: "Roles & Permissions", name: "Roles & Permissions", group: "User Management", icon: FiShield, path: "/roles-permissions", description: "Role definitions and access policies" },
  { id: "Customer Queries", name: "Customer Queries", group: "Customer Support", icon: FiHeadphones, path: "/customer-queries", description: "Customer inquiries, concierge messages, and support tickets" },
  { id: "Legal & FAQs", name: "Legal & FAQs", group: "Customer Support", icon: FiFileText, path: "/legal-faqs", description: "Customer FAQs, Terms of Service, and Legal & Policy Atelier" },
  { id: "Settings", name: "Settings", group: "Store Settings", icon: FiSettings, path: "/settings", description: "Store preferences, taxes, and configurations" },
  { id: "Integrations", name: "Integrations", group: "Store Settings", icon: FiPackage, path: "/integrations", description: "Third-party apps, APIs, and webhooks" },
];

export const permissionModules = availablePages.map((p) => p.name);

/**
 * Returns the access level for a specific UI page based on the role's permissions.
 * Includes official backend mapping fallbacks (Part B of API guide).
 */
export const getPermissionForPage = (role, page) => {
  if (!role || !role.permissions) return "No Access";
  if (role.permissions[page.name]) return role.permissions[page.name];
  if (role.permissions[page.id]) return role.permissions[page.id];

  // Official mapping fallbacks for shared backend modules
  if (page.id === "Analytics" && role.permissions["Reports"]) return role.permissions["Reports"];
  if (page.id === "Admin Users" && role.permissions["Users"]) return role.permissions["Users"];
  if (["Banners", "Coupons", "Reviews"].includes(page.id) && role.permissions["Marketing"]) return role.permissions["Marketing"];
  if (page.id === "Payments" && role.permissions["Finance"]) return role.permissions["Finance"];
  if (page.id === "Returns" && role.permissions["Orders"]) return role.permissions["Orders"];
  if (page.id === "Segments" && role.permissions["Customers"]) return role.permissions["Customers"];
  if (page.id === "Customer Queries" && (role.permissions["Support"] || role.permissions["Customers"] || role.permissions["Settings"])) return role.permissions["Support"] || role.permissions["Customers"] || role.permissions["Settings"];
  if (page.id === "Legal & FAQs" && role.permissions["Settings"]) return role.permissions["Settings"];

  return "No Access";
};

// Dynamic datasets initialized to empty arrays (zero mock data)
export const initialRoles = [];

export const permissionOverview = [];

export const roleUsage = [];

export const recentActivities = [];

export function RoleGraphic({ role = {} }) {
  const icon = role?.icon || (role?.name?.toLowerCase().includes("super") ? "crown" : "user");
  if (icon === "crown") return <RiVipCrownLine />;
  if (icon === "user") return <RiShieldUserLine />;
  if (icon === "manager") return <FiShoppingBag />;
  if (icon === "edit") return <RiPencilRuler2Line />;
  if (icon === "support") return <RiCustomerService2Line />;
  if (icon === "viewer") return <RiBarChartBoxLine />;
  if (icon === "finance") return <RiMoneyDollarCircleLine />;
  return <FiBox />;
}

const toneMap = {
  purple: "bg-[#efe8ff] text-[#7a4cdb]",
  blue: "bg-[#e3edff] text-[#0056c3]",
  orange: "bg-[#fff0d8] text-[#d66c00]",
  green: "bg-[#def6e5] text-[#138a42]",
  violet: "bg-[#f3e8ff] text-[#9333ea]",
  amber: "bg-[#fef3c7] text-[#d97706]",
  pink: "bg-[#fce7f3] text-[#db2777]",
  slate: "bg-[#f1f5f9] text-[#64748b]",
};

export function RoleIcon({ role, className = "", style }) {
  const toneClass = toneMap[role?.tone] || "bg-[#e3edff] text-[#0056c3]";
  return (
    <span
      style={style}
      className={`w-[34px] h-[34px] rounded-lg grid place-items-center text-base shrink-0 ${toneClass} ${className}`}
    >
      <RoleGraphic role={role} />
    </span>
  );
}

const typeMap = {
  system: "bg-[#e3edff] text-[#0056c3]",
  custom: "bg-[#fff0d8] text-[#d66c00]",
};

export function TypePill({ type }) {
  const normalized = type?.toLowerCase() || "custom";
  const colorClass = typeMap[normalized] || "bg-[#f0f2f7] text-[#566178]";
  return (
    <span
      className={`inline-flex items-center justify-center h-[22px] px-2.5 rounded-md text-[11px] font-extrabold whitespace-nowrap ${colorClass}`}
    >
      {type || "Custom"}
    </span>
  );
}

const statusMap = {
  active: "bg-[#def6e5] text-[#138a42]",
  inactive: "bg-[#ffe8eb] text-[#d32f2f]",
};

export function StatusPill({ status }) {
  const normalized = status?.toLowerCase() || "active";
  const colorClass = statusMap[normalized] || "bg-[#f0f2f7] text-[#566178]";
  return (
    <span
      className={`inline-flex items-center gap-[5px] h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${colorClass}`}
    >
      <i className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
      {status || "Active"}
    </span>
  );
}
