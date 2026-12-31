import api from "../auth/api";
import { parseNumericId } from "./adminUserService";

/**
 * ============================================================================
 * Amihive Backend - Admin Roles & Permissions API Service (Part B)
 * ============================================================================
 * Official integration for Roles & Permissions page.
 * Base URL: http://localhost:8080/api / https://e-commerce-backend-2-s5hc.onrender.com/api
 * Auth: Authorization: Bearer <JWT> of a user with role ADMIN
 * ============================================================================
 */

export const UI_PAGE_TO_MODULE_MAP = {
  Dashboard: "Dashboard",
  Orders: "Orders",
  Returns: "Orders",
  Products: "Products",
  Inventory: "Inventory",
  Customers: "Customers",
  Segments: "Customers",
  Banners: "Marketing",
  Coupons: "Marketing",
  Reviews: "Marketing",
  Payments: "Finance",
  Analytics: "Reports",
  "Analytics & Reports": "Reports",
  "Admin Users": "Users",
  "Roles & Permissions": "Roles & Permissions",
  Settings: "Settings",
  Integrations: "Integrations",
};

export const ACCESS_LEVEL_MAP = {
  "Full Access": "FULL_ACCESS",
  "Write Access": "WRITE_ACCESS",
  "Read Access": "READ_ACCESS",
  "No Access": "NO_ACCESS",
  FULL_ACCESS: "Full Access",
  WRITE_ACCESS: "Write Access",
  READ_ACCESS: "Read Access",
  NO_ACCESS: "No Access",
};

export const adminRoleService = {
  /**
   * Endpoint 7: GET /api/admin/roles
   * Returns all roles with permissions array.
   * Query params: search, type (SYSTEM/CUSTOM), status (ACTIVE/INACTIVE)
   */
  getRoles: (params = {}) => {
    return api.get("/admin/roles", { params });
  },

  /**
   * Endpoint 8: GET /api/admin/roles/{id}
   * Returns one role with permissions.
   */
  getRoleById: (id) => {
    return api.get(`/admin/roles/${parseNumericId(id)}`);
  },

  /**
   * Endpoint 9: POST /api/admin/roles
   * Creates a role. Name is required. Type defaults to CUSTOM.
   * @param {Object} body - { name, subtitle, description, type, status, permissions: [{ module, accessLevel }] }
   */
  createRole: (body) => {
    const payload = {
      name: body.name ? String(body.name).trim() : "",
      subtitle: body.subtitle || "",
      description: body.description || "",
      type: body.type ? String(body.type).toUpperCase() : "CUSTOM",
      status: body.status ? String(body.status).toUpperCase() : "ACTIVE",
      permissions: Array.isArray(body.permissions) ? body.permissions : [],
    };
    return api.post("/admin/roles", payload);
  },

  /**
   * Endpoint 10: PUT /api/admin/roles/{id}
   * Updates role. Full update: name is required.
   */
  updateRole: (id, body) => {
    const payload = {
      name: body.name ? String(body.name).trim() : "",
      subtitle: body.subtitle !== undefined ? body.subtitle : "",
      description: body.description !== undefined ? body.description : "",
      type: body.type ? String(body.type).toUpperCase() : "CUSTOM",
      status: body.status ? String(body.status).toUpperCase() : "ACTIVE",
    };
    if (Array.isArray(body.permissions)) {
      payload.permissions = body.permissions;
    }
    return api.put(`/admin/roles/${parseNumericId(id)}`, payload);
  },

  /**
   * Endpoint 11: PUT /api/admin/roles/{id}/permissions
   * Replaces the complete permission set. Body is a JSON array: [{ module, accessLevel }]
   */
  updateRolePermissions: (id, permissionsArray = []) => {
    return api.put(`/admin/roles/${parseNumericId(id)}/permissions`, permissionsArray);
  },

  /**
   * Endpoint 12: POST /api/admin/roles/{id}/duplicate
   * Duplicates role (creates "<name> Copy" with type CUSTOM and status ACTIVE).
   */
  duplicateRole: (id) => {
    return api.post(`/admin/roles/${parseNumericId(id)}/duplicate`);
  },

  /**
   * Endpoint 13: PUT /api/admin/roles/{id}/status
   * Activate / Deactivate role. Body: { status: "ACTIVE" | "INACTIVE" }
   */
  updateRoleStatus: (id, status) => {
    return api.put(`/admin/roles/${parseNumericId(id)}/status`, {
      status: String(status).toUpperCase(),
    });
  },

  /**
   * Endpoint 14: DELETE /api/admin/roles/{id}
   * Permanently deletes custom role. SYSTEM roles cannot be deleted.
   */
  deleteRole: (id) => {
    return api.delete(`/admin/roles/${parseNumericId(id)}`);
  },
};

/**
 * Maps a UI permissions dictionary (e.g. { Orders: "Full Access", ... })
 * to backend API format: [{ module: "Orders", accessLevel: "FULL_ACCESS" }]
 */
export function convertUiPermissionsToApi(uiPermissions = {}) {
  const moduleAccess = {};

  const accessRank = {
    FULL_ACCESS: 4,
    WRITE_ACCESS: 3,
    READ_ACCESS: 2,
    NO_ACCESS: 1,
  };

  Object.entries(uiPermissions).forEach(([pageName, accessLabel]) => {
    const module = UI_PAGE_TO_MODULE_MAP[pageName] || pageName;
    const level = ACCESS_LEVEL_MAP[accessLabel] || "NO_ACCESS";

    if (!moduleAccess[module] || accessRank[level] > accessRank[moduleAccess[module]]) {
      moduleAccess[module] = level;
    }
  });

  return Object.entries(moduleAccess).map(([module, accessLevel]) => ({
    module,
    accessLevel,
  }));
}

/**
 * Maps backend API permissions array ([{ module, accessLevel }])
 * back to UI permissions dictionary ({ "Dashboard": "Full Access", ... })
 */
export function convertApiPermissionsToUi(apiPermissions = []) {
  const uiMap = {};
  if (!Array.isArray(apiPermissions)) return uiMap;

  const moduleMap = {};
  apiPermissions.forEach((p) => {
    if (p && p.module) {
      moduleMap[p.module] = ACCESS_LEVEL_MAP[p.accessLevel] || "No Access";
    }
  });

  Object.entries(UI_PAGE_TO_MODULE_MAP).forEach(([pageName, module]) => {
    uiMap[pageName] = moduleMap[module] || "No Access";
  });

  return uiMap;
}

export function formatRoleDate(iso) {
  if (!iso || iso === "—") return "—";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return (
      d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }) +
      " " +
      d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    );
  } catch {
    return String(iso);
  }
}

/**
 * Converts a backend Role DTO to UI Role representation
 */
export function dtoToRole(dto) {
  if (!dto) return null;
  const rawId = dto.id;
  const displayId = `ROLE-${String(rawId).padStart(3, "0")}`;

  const type = String(dto.type).toUpperCase() === "SYSTEM" ? "System" : "Custom";
  const status = String(dto.status).toUpperCase() === "INACTIVE" ? "Inactive" : "Active";

  const lowerName = String(dto.name || "").toLowerCase();
  let icon = "user";
  let tone = "blue";
  if (lowerName.includes("super") || lowerName.includes("admin")) {
    icon = "crown";
    tone = "purple";
  } else if (lowerName.includes("manager")) {
    icon = "manager";
    tone = "blue";
  } else if (lowerName.includes("finance") || lowerName.includes("account")) {
    icon = "finance";
    tone = "emerald";
  } else if (
    lowerName.includes("editor") ||
    lowerName.includes("marketing") ||
    lowerName.includes("content")
  ) {
    icon = "edit";
    tone = "amber";
  } else if (lowerName.includes("support")) {
    icon = "support";
    tone = "rose";
  } else if (lowerName.includes("view") || lowerName.includes("audit")) {
    icon = "viewer";
    tone = "gray";
  }

  const uiPermissions = convertApiPermissionsToUi(dto.permissions || []);

  const activePages = Object.keys(UI_PAGE_TO_MODULE_MAP).filter(
    (pageName) => uiPermissions[pageName] && uiPermissions[pageName] !== "No Access"
  );

  return {
    id: displayId,
    rawId,
    name: dto.name || "Untitled Role",
    subtitle: dto.subtitle || "",
    type,
    users: Number(dto.users || 0),
    description: dto.description || "",
    status,
    icon,
    tone,
    createdOn: formatRoleDate(dto.createdOn),
    lastUpdated: formatRoleDate(dto.lastUpdated),
    rawCreatedOn: dto.createdOn,
    rawLastUpdated: dto.lastUpdated,
    createdBy: dto.createdBy || "System",
    permissions: uiPermissions,
    pages: activePages,
    rawPermissions: dto.permissions || [],
  };
}

export default adminRoleService;
