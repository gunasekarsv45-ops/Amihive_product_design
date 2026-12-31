import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { FiShield, FiUserCheck, FiUsers } from "react-icons/fi";
import adminUserService, { dtoToAdminUser, parseNumericId } from "../services/Admin/adminUserService";
import adminRoleService, { dtoToRole } from "../services/Admin/adminRoleService";

const AdminUsersContext = createContext(null);

export function AdminUsersProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, title = "Admin Users") => {
    setToast({ title, message });
    clearTimeout(window.__adminUsersCtxToast);
    window.__adminUsersCtxToast = setTimeout(() => setToast(null), 3000);
  }, []);

  /**
   * 1. LOAD ALL STAFF USERS & ROLES
   * Endpoints:
   *   GET /api/admin/users
   *   GET /api/admin/roles
   * Uses .then(), .catch(), .finally()
   */
  const loadUsers = useCallback(() => {
    setLoading(true);
    setError(null);

    const usersPromise = adminUserService.getUsers();
    const rolesPromise = adminRoleService.getRoles();

    Promise.all([usersPromise, rolesPromise])
      .then(([usersRes, rolesRes]) => {
        const rawUsers = Array.isArray(usersRes) ? usersRes : [];
        const mappedUsers = rawUsers.map(dtoToAdminUser).filter(Boolean);
        setUsers(mappedUsers);

        const rawRoles = Array.isArray(rolesRes) ? rolesRes : [];
        const mappedRoles = rawRoles.map(dtoToRole).filter(Boolean);
        setRoles(mappedRoles);
      })
      .catch((err) => {
        console.error("[AdminUsersContext] Error loading staff users/roles:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with an administrator account.");
          showToast("Admin access required.");
        } else {
          setError(err?.message || "Failed to load staff users from server.");
          showToast(err?.message || "Failed to load staff users.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /**
   * 2. CREATE STAFF USER
   * Endpoint 3: POST /api/admin/users
   * Uses .then(), .catch(), .finally()
   */
  const addUser = useCallback(
    (form) => {
      setUpdating(true);
      return adminUserService
        .createUser(form)
        .then((createdDto) => {
          const newUser = dtoToAdminUser(createdDto);
          if (newUser) {
            setUsers((prev) => [newUser, ...prev]);
          }
          showToast(`${form.name || form.email} added as ${form.role || "Support"}.`);
          return newUser;
        })
        .catch((err) => {
          console.error("[AdminUsersContext] Error adding staff user:", err);
          showToast(err?.message || "Failed to add staff user.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 3. UPDATE STAFF USER (Profile + Role)
   * Endpoints 4 & 5: PUT /api/admin/users/{id} & PUT /api/admin/users/{id}/role
   * Uses .then(), .catch(), .finally()
   */
  const updateUser = useCallback(
    (id, form) => {
      const numericId = parseNumericId(id);
      setUpdating(true);

      const updateProfilePromise = adminUserService.updateUser(numericId, {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
      });

      const updateRolePromise = form.role
        ? adminUserService.updateUserRole(numericId, form.role)
        : Promise.resolve();

      return Promise.all([updateProfilePromise, updateRolePromise])
        .then(([updatedDto]) => {
          const updatedUser = dtoToAdminUser(updatedDto);
          setUsers((prev) =>
            prev.map((u) => (u.rawId === numericId ? { ...u, ...updatedUser, role: form.role || u.role } : u))
          );
          showToast(`${form.name || "User"} updated successfully.`);
          return updatedUser;
        })
        .catch((err) => {
          console.error("[AdminUsersContext] Error updating staff user:", err);
          showToast(err?.message || "Failed to update staff user.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 4. CHANGE USER ROLE
   * Endpoint 5: PUT /api/admin/users/{id}/role
   * Uses .then(), .catch(), .finally()
   */
  const changeUserRole = useCallback(
    (id, newRole) => {
      const numericId = parseNumericId(id);
      setUpdating(true);

      return adminUserService
        .updateUserRole(numericId, newRole)
        .then(() => {
          setUsers((prev) =>
            prev.map((u) => (u.rawId === numericId ? { ...u, role: newRole } : u))
          );
          showToast(`Role changed to ${newRole}.`);
        })
        .catch((err) => {
          console.error("[AdminUsersContext] Error changing staff role:", err);
          showToast(err?.message || "Failed to change user role.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 5. DEMOTE USER (Remove Admin Access)
   * Endpoint 6: PUT /api/admin/users/{id}/demote
   * Uses .then(), .catch(), .finally()
   */
  const demoteUser = useCallback(
    (id) => {
      const numericId = parseNumericId(id);
      setUpdating(true);

      return adminUserService
        .demoteUser(numericId)
        .then(() => {
          setUsers((prev) => prev.filter((u) => u.rawId !== numericId));
          showToast("Staff access removed successfully.");
        })
        .catch((err) => {
          console.error("[AdminUsersContext] Error removing staff access:", err);
          showToast(err?.message || "Failed to remove staff access.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // ============================================================================
  // DERIVED COMPUTED VALUES
  // ============================================================================

  // KPI tuples computed from live staff users list
  const kpis = useMemo(() => {
    const total = users.length;
    const activeCount = users.filter((u) => !u.isBlocked).length;
    const adminCount = users.filter((u) => String(u.role).toLowerCase() === "admin").length;
    const managerCount = users.filter((u) => String(u.role).toLowerCase() === "manager").length;
    const supportCount = users.filter((u) => String(u.role).toLowerCase() === "support").length;

    return [
      ["Total Admin Users", total.toLocaleString("en-IN"), "0.0%", "vs last period", "purple", FiUsers],
      ["Active Users", activeCount.toLocaleString("en-IN"), "0.0%", "vs last period", "success", FiShield],
      ["Admins", adminCount.toLocaleString("en-IN"), "0.0%", "vs last period", "warning", FiShield],
      ["Managers", managerCount.toLocaleString("en-IN"), "0.0%", "vs last period", "danger", FiUsers],
      ["Support", supportCount.toLocaleString("en-IN"), "0.0%", "vs last period", "trust", FiUserCheck],
    ];
  }, [users]);

  // Role distribution for donut card computed from staff list
  const roleDistribution = useMemo(() => {
    const total = users.length;
    if (total === 0) return [];

    const adminCount = users.filter((u) => String(u.role).toLowerCase() === "admin").length;
    const managerCount = users.filter((u) => String(u.role).toLowerCase() === "manager").length;
    const supportCount = users.filter((u) => String(u.role).toLowerCase() === "support").length;

    const items = [];
    if (adminCount > 0) {
      items.push({
        label: "Admin",
        value: `${adminCount} (${((adminCount / total) * 100).toFixed(1)}%)`,
        color: "#0056c3",
      });
    }
    if (managerCount > 0) {
      items.push({
        label: "Manager",
        value: `${managerCount} (${((managerCount / total) * 100).toFixed(1)}%)`,
        color: "#fd661d",
      });
    }
    if (supportCount > 0) {
      items.push({
        label: "Support",
        value: `${supportCount} (${((supportCount / total) * 100).toFixed(1)}%)`,
        color: "#16a34a",
      });
    }

    return items;
  }, [users]);

  const value = {
    users,
    roles,
    loading,
    updating,
    error,
    toast,
    showToast,
    loadUsers,
    addUser,
    updateUser,
    changeUserRole,
    demoteUser,
    kpis,
    roleDistribution,
  };

  return (
    <AdminUsersContext.Provider value={value}>
      {children}
    </AdminUsersContext.Provider>
  );
}

export function useAdminUsers() {
  const context = useContext(AdminUsersContext);
  if (!context) {
    throw new Error("useAdminUsers must be used within an AdminUsersProvider");
  }
  return context;
}

export default AdminUsersContext;
