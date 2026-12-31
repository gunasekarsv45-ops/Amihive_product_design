export const ACCESS_RANK = {
  NO_ACCESS: 0,
  READ_ACCESS: 1,
  WRITE_ACCESS: 2,
  FULL_ACCESS: 3,
};

// Sidebar page -> backend permission module (same mapping as AdminAuthorizationService)
export const PAGE_MODULE = {
  Dashboard: "Dashboard",
  Orders: "Orders",
  Returns: "Orders",
  Products: "Products",
  Categories: "Products",
  "Sub Category": "Products",
  "Sub Categories": "Products",
  Brands: "Products",
  Variants: "Products",
  Inventory: "Inventory",
  Customers: "Customers",
  Segments: "Customers",
  Banners: "Marketing",
  Coupons: "Marketing",
  Reviews: "Marketing",
  Payments: "Finance",
  Analytics: "Reports",
  "Admin Users": "Users",
  "Roles & Permissions": "Roles & Permissions",
  "Customer Queries": "Support",
  "Legal & FAQs": "Legal & FAQs",
  Settings: "Settings",
  Integrations: "Integrations",
};

export const PAGE_PATH = {
  Dashboard: "/dashboard",
  Orders: "/orders",
  Returns: "/returns",
  Products: "/products",
  Categories: "/categories",
  "Sub Category": "/subcategories",
  "Sub Categories": "/subcategories",
  Brands: "/brands",
  Variants: "/variants",
  Inventory: "/inventory",
  Customers: "/customers",
  Segments: "/segments",
  Banners: "/banners",
  Coupons: "/coupons",
  Reviews: "/reviews",
  Payments: "/payments",
  Analytics: "/analytics",
  "Admin Users": "/admin-users",
  "Roles & Permissions": "/roles-permissions",
  "Customer Queries": "/customer-queries",
  "Legal & FAQs": "/legal-faqs",
  Settings: "/settings",
  Integrations: "/integrations",
};

export const PAGE_ORDER = Object.keys(PAGE_PATH);

export function normalizeRole(role) {
  const r = String(role || "").trim().toUpperCase();
  if (!r) return null;
  if (r === "USER" || r === "ADMIN") return r;
  return "STAFF"; // any custom role created in Roles & Permissions
}

export function isPanelRole(role) {
  return role === "ADMIN" || role === "STAFF";
}

export function normalizeLevel(level) {
  const s = String(level || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (s in ACCESS_RANK) return s;
  if (["FULL", "MANAGE"].includes(s)) return "FULL_ACCESS";
  if (["WRITE", "EDIT", "WRITE_ONLY", "READ_WRITE"].includes(s)) return "WRITE_ACCESS";
  if (["READ", "READ_ONLY", "VIEW", "VIEW_ONLY"].includes(s)) return "READ_ACCESS";
  return "NO_ACCESS";
}

// Accepts ["PERM_Products:FULL_ACCESS"] or [{ module, accessLevel }]
// Always returns ["Module:LEVEL", ...]
export function normalizePermissions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((p) => {
      if (typeof p === "string") {
        const body = p.replace(/^PERM_/, "");
        const i = body.lastIndexOf(":");
        if (i < 0) return null;
        return `${body.slice(0, i)}:${normalizeLevel(body.slice(i + 1))}`;
      }
      if (p?.module) {
        return `${p.module}:${normalizeLevel(p.accessLevel || p.access)}`;
      }
      return null;
    })
    .filter(Boolean);
}

export function moduleRank(permissions, module) {
  let best = 0;
  for (const p of permissions || []) {
    const i = p.lastIndexOf(":");
    if (i < 0) continue;
    if (p.slice(0, i).toLowerCase() !== String(module).toLowerCase()) continue;
    best = Math.max(best, ACCESS_RANK[normalizeLevel(p.slice(i + 1))] ?? 0);
  }
  return best;
}

// 0 = no access, 1 = read, 2 = write, 3 = full
export function pageRank(role, permissions, page) {
  if (role === "ADMIN") return 3;
  if (role !== "STAFF") return 0;
  const module = PAGE_MODULE[page];
  if (!module) return 0;
  const rank = moduleRank(permissions, module);
  if (rank > 0) return rank;
  if (page === "Customer Queries") return moduleRank(permissions, "Support") || moduleRank(permissions, "Customers") || moduleRank(permissions, "Settings");
  if (page === "Legal & FAQs") return moduleRank(permissions, "Settings");
  return 0;
}

export function firstAllowedPath(role, permissions) {
  if (role === "ADMIN") return "/dashboard";
  for (const page of PAGE_ORDER) {
    if (pageRank(role, permissions, page) >= 1) return PAGE_PATH[page];
  }
  return null;
}

export function homePathFor(role, permissions) {
  if (role === "ADMIN") return "/dashboard";
  if (role === "STAFF") return firstAllowedPath(role, permissions) || "/dashboard";
  return "/home";
}

export function readStoredSession() {
  try {
    const s =
      JSON.parse(sessionStorage.getItem("amihive_auth") || "null") ||
      JSON.parse(localStorage.getItem("amihive_auth") || "null");
    return s && typeof s === "object" ? s : null;
  } catch {
    return null;
  }
}

export function buildSession(base, userData, token, access) {
  const role = normalizeRole(userData.role);
  const rawPermissions =
    access?.permissions ??
    base?.access?.permissions ??
    userData.permissions ??
    base?.permissions;

  return {
    ...base,
    ...userData,
    token,
    role, // USER | ADMIN | STAFF
    roleKey: userData.role, // original value, e.g. CONTENT_MANAGER
    roleName:
      access?.roleName ??
      base?.access?.roleName ??
      userData.roleName ??
      base?.roleName ??
      userData.role,
    permissions: normalizePermissions(rawPermissions),
  };
}
