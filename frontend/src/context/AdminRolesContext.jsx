import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { FiShield, FiUserCheck, FiUsers } from "react-icons/fi";
import adminRoleService, {
  convertUiPermissionsToApi,
  dtoToRole,
} from "../services/Admin/adminRoleService";

const AdminRolesContext = createContext(null);

export function AdminRolesProvider({ children }) {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, title = "Roles & Permissions") => {
    setToast({ title, message });
    clearTimeout(window.__adminRolesCtxToast);
    window.__adminRolesCtxToast = setTimeout(() => setToast(null), 3000);
  }, []);

  /**
   * 1. LOAD ALL ROLES
   * Endpoint 1: GET /api/admin/roles
   * Uses .then(), .catch(), .finally()
   */
  const loadRoles = useCallback(
    (params = {}) => {
      setLoading(true);
      setError(null);

      return adminRoleService
        .getRoles(params)
        .then((response) => {
          const rawList = Array.isArray(response) ? response : [];
          const mappedRoles = rawList.map(dtoToRole).filter(Boolean);
          setRoles(mappedRoles);
          return mappedRoles;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error loading roles:", err);
          if (err?.status === 401) {
            window.location.href = "/login";
            return;
          }
          if (err?.status === 403) {
            setError("Admin access required. Please log in with an administrator account.");
            showToast("Admin access required.");
          } else {
            setError(err?.message || "Failed to load roles from server.");
            showToast(err?.message || "Failed to load roles.");
          }
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [showToast]
  );

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  /**
   * 2. CREATE ROLE
   * Endpoint 3: POST /api/admin/roles
   * Uses .then(), .catch(), .finally()
   */
  const createRole = useCallback(
    (form) => {
      setUpdating(true);
      const apiPermissions = form.permissions
        ? convertUiPermissionsToApi(form.permissions)
        : [];

      const body = {
        name: form.name?.trim(),
        subtitle: form.subtitle?.trim() || "",
        description: form.description?.trim() || "",
        type: form.type ? String(form.type).toUpperCase() : "CUSTOM",
        status: form.status ? String(form.status).toUpperCase() : "ACTIVE",
        permissions: apiPermissions,
      };

      return adminRoleService
        .createRole(body)
        .then((createdDto) => {
          const newRole = dtoToRole(createdDto);
          showToast(`Role "${form.name}" created successfully.`);
          loadRoles();
          return newRole;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error creating role:", err);
          showToast(err?.message || "Failed to create role.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 3. UPDATE ROLE (Details + optional permissions)
   * Endpoint 4: PUT /api/admin/roles/{id}
   * Uses .then(), .catch(), .finally()
   */
  const updateRole = useCallback(
    (rawId, form) => {
      setUpdating(true);
      const body = {
        name: form.name?.trim(),
        subtitle: form.subtitle !== undefined ? form.subtitle : "",
        description: form.description !== undefined ? form.description : "",
        type: form.type ? String(form.type).toUpperCase() : "CUSTOM",
        status: form.status ? String(form.status).toUpperCase() : "ACTIVE",
      };

      if (form.permissions) {
        body.permissions = convertUiPermissionsToApi(form.permissions);
      }

      return adminRoleService
        .updateRole(rawId, body)
        .then((updatedDto) => {
          const updatedRole = dtoToRole(updatedDto);
          showToast(`Role "${form.name || 'Role'}" updated successfully.`);
          loadRoles();
          return updatedRole;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error updating role:", err);
          showToast(err?.message || "Failed to update role.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 4. UPDATE ROLE PERMISSIONS
   * Endpoint 5: PUT /api/admin/roles/{id}/permissions
   * Uses .then(), .catch(), .finally()
   */
  const updateRolePermissions = useCallback(
    (rawId, uiPermissions) => {
      setUpdating(true);
      const permissionsArray = convertUiPermissionsToApi(uiPermissions);

      return adminRoleService
        .updateRolePermissions(rawId, permissionsArray)
        .then((updatedDto) => {
          const updatedRole = dtoToRole(updatedDto);
          showToast(`Permissions updated for role "${updatedRole?.name || 'Role'}".`);
          loadRoles();
          return updatedRole;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error updating role permissions:", err);
          showToast(err?.message || "Failed to update permissions.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 5. DUPLICATE ROLE
   * Endpoint 6: POST /api/admin/roles/{id}/duplicate
   * Uses .then(), .catch(), .finally()
   */
  const duplicateRole = useCallback(
    (rawId, roleName = "Role") => {
      setUpdating(true);
      return adminRoleService
        .duplicateRole(rawId)
        .then((createdDto) => {
          const newRole = dtoToRole(createdDto);
          showToast(`Role "${newRole?.name || roleName + ' Copy'}" duplicated successfully.`);
          loadRoles();
          return newRole;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error duplicating role:", err);
          showToast(err?.message || "Failed to duplicate role.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 6. UPDATE ROLE STATUS (Activate / Deactivate)
   * Endpoint 7: PUT /api/admin/roles/{id}/status
   * Uses .then(), .catch(), .finally()
   */
  const updateRoleStatus = useCallback(
    (rawId, status, roleName = "Role") => {
      setUpdating(true);
      const normalizedStatus = String(status).toUpperCase();

      return adminRoleService
        .updateRoleStatus(rawId, normalizedStatus)
        .then((updatedDto) => {
          const updatedRole = dtoToRole(updatedDto);
          const label = normalizedStatus === "ACTIVE" ? "activated" : "deactivated";
          showToast(`Role "${roleName}" has been ${label}.`);
          loadRoles();
          return updatedRole;
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error updating role status:", err);
          showToast(err?.message || "Failed to update role status.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 7. DELETE ROLE
   * Endpoint 8: DELETE /api/admin/roles/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteRole = useCallback(
    (rawId, roleName = "Role") => {
      setUpdating(true);
      return adminRoleService
        .deleteRole(rawId)
        .then(() => {
          showToast(`Role "${roleName}" was deleted.`);
          loadRoles();
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error deleting role:", err);
          showToast(err?.message || "Failed to delete role.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * 8. BULK ACTIVATE / DEACTIVATE
   * Loops over Endpoint 7 using Promise.all and .then(), .catch(), .finally()
   */
  const bulkUpdateStatus = useCallback(
    (rawIds = [], nextStatus = "ACTIVE") => {
      if (rawIds.length === 0) return Promise.resolve();
      setUpdating(true);
      const normalizedStatus = String(nextStatus).toUpperCase();

      const promises = rawIds.map((id) =>
        adminRoleService.updateRoleStatus(id, normalizedStatus)
      );

      return Promise.all(promises)
        .then(() => {
          const label = normalizedStatus === "ACTIVE" ? "activated" : "deactivated";
          showToast(`${rawIds.length} roles ${label} successfully.`);
          loadRoles();
        })
        .catch((err) => {
          console.error("[AdminRolesContext] Error in bulk status update:", err);
          showToast(err?.message || "Failed to update status for selected roles.");
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadRoles, showToast]
  );

  /**
   * DYNAMIC KPIS
   * Computed strictly from Endpoint 1 data:
   * Total Roles, Active Roles, Custom Roles, Users with Roles, Permission Groups (12)
   */
  const kpis = useMemo(() => {
    const total = roles.length;
    const active = roles.filter((r) => r.status === "Active").length;
    const custom = roles.filter((r) => r.type === "Custom").length;
    const usersWithRoles = roles.reduce(
      (sum, r) => sum + (Number(r.users) || 0),
      0
    );

    return [
      ["Total Roles", String(total), "0.0%", "total defined", "purple", FiUsers],
      ["Active Roles", String(active), "0.0%", "operational", "success", FiShield],
      ["Custom Roles", String(custom), "0.0%", "user-configured", "warning", FiShield],
      ["Users with Roles", String(usersWithRoles), "0.0%", "assigned staff", "danger", FiUserCheck],
      ["Permission Groups", "12", "0.0%", "configured modules", "trust", FiShield],
    ];
  }, [roles]);

  /**
   * DYNAMIC SUMMARY GRID METRICS
   * 1. Permissions distribution: counts access levels across all roles' permissions
   * 2. Role usage: user count per role
   */
  const permissionDistribution = useMemo(() => {
    if (!roles || roles.length === 0) return [];
    let full = 0;
    let write = 0;
    let read = 0;
    let none = 0;

    roles.forEach((r) => {
      if (r.rawPermissions && Array.isArray(r.rawPermissions)) {
        r.rawPermissions.forEach((p) => {
          if (p.accessLevel === "FULL_ACCESS") full++;
          else if (p.accessLevel === "WRITE_ACCESS") write++;
          else if (p.accessLevel === "READ_ACCESS") read++;
          else none++;
        });
      } else if (r.permissions && typeof r.permissions === "object") {
        Object.values(r.permissions).forEach((lvl) => {
          if (lvl === "Full Access") full++;
          else if (lvl === "Write Access") write++;
          else if (lvl === "Read Access") read++;
          else none++;
        });
      }
    });

    const total = full + write + read + none || 1;
    return [
      {
        label: "Full Access",
        value: `${full} (${((full / total) * 100).toFixed(1)}%)`,
        color: "#0056c3",
      },
      {
        label: "Write Access",
        value: `${write} (${((write / total) * 100).toFixed(1)}%)`,
        color: "#10b981",
      },
      {
        label: "Read Access",
        value: `${read} (${((read / total) * 100).toFixed(1)}%)`,
        color: "#f59e0b",
      },
      {
        label: "No Access",
        value: `${none} (${((none / total) * 100).toFixed(1)}%)`,
        color: "#94a3b8",
      },
    ].filter((item) => !item.value.startsWith("0 (0.0%)"));
  }, [roles]);

  const roleUsage = useMemo(() => {
    if (!roles || roles.length === 0) return [];
    return roles.map((r) => ({
      label: r.name,
      value: Number(r.users) || 0,
      color: r.type === "System" ? "#0056c3" : "#7a4cdb",
    }));
  }, [roles]);

  const value = {
    roles,
    loading,
    updating,
    error,
    toast,
    kpis,
    permissionDistribution,
    roleUsage,
    loadRoles,
    createRole,
    updateRole,
    updateRolePermissions,
    duplicateRole,
    updateRoleStatus,
    deleteRole,
    bulkUpdateStatus,
    showToast,
  };

  return (
    <AdminRolesContext.Provider value={value}>
      {children}
    </AdminRolesContext.Provider>
  );
}

export function useAdminRoles() {
  const context = useContext(AdminRolesContext);
  if (!context) {
    throw new Error("useAdminRoles must be used within an AdminRolesProvider");
  }
  return context;
}

export default AdminRolesContext;
