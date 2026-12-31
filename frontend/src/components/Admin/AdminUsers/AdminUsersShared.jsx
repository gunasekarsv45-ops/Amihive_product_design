import React from "react";
import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiCalendar,
  FiCreditCard,
  FiHome,
  FiImage,
  FiPackage,
  FiRotateCcw,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiTag,
  FiUser,
  FiUserCheck,
  FiUserMinus,
  FiUsers,
} from "react-icons/fi";

export const adminUsersCss = "";

// Dynamic datasets initialized to empty arrays (zero mock data)
export const avatars = {};

export const systemPages = [
  { id: "Dashboard", name: "Dashboard", category: "Overview", icon: FiHome },
  { id: "Orders", name: "Orders", category: "Sales", icon: FiShoppingBag },
  { id: "Returns", name: "Returns", category: "Sales", icon: FiRotateCcw },
  { id: "Products", name: "Products", category: "Catalog", icon: FiPackage },
  { id: "Inventory", name: "Inventory", category: "Catalog", icon: FiBox },
  { id: "Customers", name: "Customers", category: "Audience", icon: FiUsers },
  { id: "Segments", name: "Segments", category: "Audience", icon: FiUser },
  { id: "Banners", name: "Banners", category: "Marketing", icon: FiImage },
  { id: "Coupons", name: "Coupons", category: "Marketing", icon: FiTag },
  { id: "Reviews", name: "Reviews", category: "Marketing", icon: FiStar },
  { id: "Payments", name: "Payments", category: "Finance", icon: FiCreditCard },
  { id: "Analytics", name: "Analytics", category: "Finance", icon: FiBarChart2 },
  { id: "Admin Users", name: "Admin Users", category: "Administration", icon: FiUsers },
  { id: "Roles & Permissions", name: "Roles & Permissions", category: "Administration", icon: FiShield },
  { id: "Settings", name: "Settings", category: "Settings", icon: FiSettings },
  { id: "Integrations", name: "Integrations", category: "Settings", icon: FiPackage },
];

export const defaultRolePages = {
  "Super Admin": [
    "Dashboard", "Orders", "Returns", "Products", "Inventory",
    "Customers", "Segments", "Banners", "Coupons", "Reviews",
    "Payments", "Analytics", "Admin Users", "Roles & Permissions",
    "Settings", "Integrations",
  ],
  "Admin": [
    "Dashboard", "Orders", "Returns", "Products", "Inventory",
    "Customers", "Segments", "Banners", "Coupons", "Reviews",
    "Payments", "Analytics", "Admin Users", "Integrations",
  ],
  "Manager": [
    "Dashboard", "Orders", "Returns", "Products", "Inventory",
    "Customers", "Segments", "Reviews", "Analytics",
  ],
  "Editor": [
    "Dashboard", "Products", "Banners", "Coupons", "Reviews",
  ],
  "Support": [
    "Dashboard", "Orders", "Returns", "Customers", "Reviews",
  ],
  "Viewer": [
    "Dashboard", "Analytics",
  ],
};

export const candidateUsers = [];

export const allPermissions = systemPages.map((p) => p.id);

export const initialUsers = [];

export const roleDistribution = [];

export const recentActivity = [];

const roleStyles = {
  "super admin": "bg-[#efe8ff] text-[#7a4cdb]",
  "admin": "bg-[#e3edff] text-[#0056c3]",
  "manager": "bg-[#fff0d8] text-[#d66c00]",
  "editor": "bg-[#efe8ff] text-[#7952d7]",
  "support": "bg-[#def6e5] text-[#138a42]",
  "viewer": "bg-[#f0f2f7] text-[#566178]",
};

export function roleClass(role) {
  return `role-${role?.toLowerCase().replaceAll(" ", "") || ""}`;
}

export function RolePill({ role }) {
  const normalized = role?.toLowerCase() || "";
  const colorClass = roleStyles[normalized] || "bg-[#f0f2f7] text-[#566178]";
  return (
    <span
      className={`inline-flex items-center justify-center h-[22px] px-2.5 rounded-md text-[11px] font-extrabold whitespace-nowrap ${colorClass}`}
    >
      {role}
    </span>
  );
}

const statusStyles = {
  active: "bg-[#def6e5] text-[#138a42]",
  inactive: "bg-[#ffe8eb] text-[#d32f2f]",
  invited: "bg-[#e3edff] text-[#0056c3]",
};

export function StatusPill({ status }) {
  const normalized = status?.toLowerCase() || "";
  const colorClass = statusStyles[normalized] || "bg-[#f0f2f7] text-[#566178]";
  return (
    <span
      className={`inline-flex items-center gap-[5px] h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${colorClass}`}
    >
      <i className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
      {status}
    </span>
  );
}
