import api from "../auth/api";

/**
 * ============================================================================
 * Amihive Backend - Admin Users API Service
 * ============================================================================
 * Base URL: http://localhost:8080/api
 * Auth: Authorization: Bearer <JWT> of a staff user with access to "Users"
 * Roles are dynamic: they come from Roles & Permissions (GET /admin/roles).
 * ============================================================================
 */

export function parseNumericId(id) {
  if (id === null || id === undefined) return "";
  const cleaned = String(id).replace(/^[^\d]*/, "");
  return cleaned ? Number(cleaned) : id;
}

function extractList(res) {
  const body = res?.data ?? res;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  return [];
}

export const adminUserService = {
  /** GET /api/admin/users - all staff users (role !== USER) */
  getUsers: () => {
    return api.get("/admin/users");
  },

  /** GET /api/admin/users/{id} */
  getUserById: (id) => {
    return api.get(`/admin/users/${parseNumericId(id)}`);
  },

  /**
   * GET /api/admin/roles - active roles for the Staff Role dropdown.
   * @returns {Promise<Array<{id:number,name:string,subtitle:string}>>}
   */
  getAssignableRoles: () => {
    return api.get("/admin/roles").then((res) => {
      return extractList(res)
        .filter((r) => String(r.status || "").toUpperCase() === "ACTIVE")
        .map((r) => ({ id: r.id, name: r.name, subtitle: r.subtitle || "" }));
    });
  },

  /**
   * POST /api/admin/users
   * @param {Object} body - { name, email, password, mobile, role, roleId }
   * `role` is the role NAME exactly as in Roles & Permissions.
   */
  createUser: (body) => {
    const payload = {
      name: body.name ? String(body.name).trim() : "",
      email: body.email ? String(body.email).trim() : "",
      password: body.password || "",
      mobile: body.mobile ? String(body.mobile).trim() : "",
      role: body.role ? String(body.role).trim() : "",
    };
    if (body.roleId !== undefined && body.roleId !== null && body.roleId !== "") {
      payload.roleId = Number(body.roleId);
    }
    return api.post("/admin/users", payload);
  },

  /** PUT /api/admin/users/{id} - name, email, mobile only */
  updateUser: (id, body) => {
    const payload = {};
    if (body.name !== undefined) payload.name = String(body.name).trim();
    if (body.email !== undefined) payload.email = String(body.email).trim();
    if (body.mobile !== undefined) payload.mobile = String(body.mobile).trim();
    return api.put(`/admin/users/${parseNumericId(id)}`, payload);
  },

  /** PUT /api/admin/users/{id}/role - role NAME from Roles & Permissions */
  updateUserRole: (id, role) => {
    const payload = {
      role: String(role).trim(),
    };
    return api.put(`/admin/users/${parseNumericId(id)}/role`, payload);
  },

  /** PUT /api/admin/users/{id}/demote - role becomes USER, account kept */
  demoteUser: (id) => {
    return api.put(`/admin/users/${parseNumericId(id)}/demote`);
  },
};

// ============================================================================
// DTO MAPPERS & FORMATTERS
// ============================================================================

export function formatRole(role) {
  if (!role) return "Support";
  const upper = String(role).toUpperCase();
  if (upper === "ADMIN") return "Admin";
  if (upper === "MANAGER") return "Manager";
  if (upper === "SUPPORT") return "Support";
  if (upper === "SUPER_ADMIN" || upper === "SUPER ADMIN") return "Super Admin";
  return upper
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

function splitDateTime(value, emptyLabel = "—") {
  if (!value) return { date: emptyLabel, time: "" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: emptyLabel, time: "" };
  return {
    date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
  };
}

/**
 * Translates backend staff record to UI representation
 * @param {Object} dto - { id, name, email, mobile, role, roleId, roleName, isBlocked, createdAt, lastLoginAt }
 */
export function dtoToAdminUser(dto) {
  if (!dto) return null;

  const rawId = dto.id;
  const displayId = `USR-${String(rawId).padStart(3, "0")}`;
  const name = dto.name || "Staff Member";
  const initials = name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase())
    .join("")
    .slice(0, 2) || "AD";

  const isBlocked = Boolean(dto.isBlocked);
  const status = isBlocked ? "Inactive" : "Active";
  const roleLabel = dto.roleName || formatRole(dto.role);

  const lastLogin = splitDateTime(dto.lastLoginAt, "Never");
  const joined = splitDateTime(dto.createdAt, "—");

  return {
    id: displayId,
    rawId,
    name,
    email: dto.email || "",
    mobile: dto.mobile || "—",
    avatar: initials,
    role: roleLabel,
    roleId: dto.roleId ?? null,
    status,
    isBlocked,
    lastLoginDate: lastLogin.date,
    lastLoginTime: lastLogin.time,
    joinedDate: joined.date,
    joinedTime: joined.time,
    permissions: [],
    department: dto.department || "Operations",
    title: dto.title || roleLabel,
  };
}

export default adminUserService;