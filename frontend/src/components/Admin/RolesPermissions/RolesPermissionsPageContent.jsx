import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import RolesPermissionsPageHeader from "./RolesPermissionsPageHeader";
import RolesPermissionsKpis from "./RolesPermissionsKpis";
import RolesPermissionsFilters from "./RolesPermissionsFilters";
import RolesPermissionsBulkActions from "./RolesPermissionsBulkActions";
import RolesPermissionsTable from "./RolesPermissionsTable";
import RoleDetails from "./RoleDetails";
import RolesPermissionsSummaryGrid from "./RolesPermissionsSummaryGrid";
import CreateRoleModal from "./CreateRoleModal";
import EditRoleModal from "./EditRoleModal";
import PermissionsModal from "./PermissionsModal";
import ConfirmStatusModal from "./ConfirmStatusModal";
import DeleteRoleModal from "./DeleteRoleModal";
import RolesPermissionsToast from "./RolesPermissionsToast";
import { useAdminRoles } from "../../../context/AdminRolesContext";

export default function RolesPermissionsPageContent() {
  const {
    roles,
    loading,
    kpis,
    permissionDistribution,
    roleUsage,
    createRole: apiCreateRole,
    updateRole: apiUpdateRole,
    updateRolePermissions: apiUpdateRolePermissions,
    duplicateRole: apiDuplicateRole,
    updateRoleStatus: apiUpdateRoleStatus,
    deleteRole: apiDeleteRole,
    bulkUpdateStatus: apiBulkUpdateStatus,
    toast: contextToast,
    showToast: contextShowToast,
  } = useAdminRoles();

  const [selectedId, setSelectedId] = useState(null);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const navigate = useNavigate();
  const [tab, setTab] = useState("All Roles");
  const [status, setStatus] = useState("All Statuses");
  const [type, setType] = useState("All Types");
  const [search, setSearch] = useState("");
  const [rowMenuOpenId, setRowMenuOpenId] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editRole, setEditRole] = useState(null);
  const [permissionsRole, setPermissionsRole] = useState(null);
  const [statusRole, setStatusRole] = useState(null);
  const [deleteRoleTarget, setDeleteRoleTarget] = useState(null);
  const [localToast, setLocalToast] = useState(null);

  const showToast = (message) => {
    if (contextShowToast) {
      contextShowToast(message);
    } else {
      setLocalToast({ title: "Roles & Permissions", message });
      setTimeout(() => setLocalToast(null), 3000);
    }
  };

  // Dynamic filter tabs
  const tabs = useMemo(() => {
    const all = roles.length;
    const system = roles.filter((r) => r.type === "System").length;
    const custom = roles.filter((r) => r.type === "Custom").length;
    const inactive = roles.filter((r) => r.status === "Inactive").length;
    return [
      ["All Roles", all],
      ["System Roles", system],
      ["Custom Roles", custom],
      ["Inactive", inactive],
    ];
  }, [roles]);

  const filtered = useMemo(() => {
    return roles.filter((role) => {
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        (role.name && role.name.toLowerCase().includes(q)) ||
        (role.subtitle && role.subtitle.toLowerCase().includes(q)) ||
        (role.description && role.description.toLowerCase().includes(q));
      const tabOk =
        tab === "All Roles" ||
        (tab === "System Roles" && role.type === "System") ||
        (tab === "Custom Roles" && role.type === "Custom") ||
        (tab === "Inactive" && role.status === "Inactive");
      const statusOk = status === "All Statuses" || role.status === status;
      const typeOk = type === "All Types" || role.type === type;
      return searchOk && tabOk && statusOk && typeOk;
    });
  }, [roles, search, tab, status, type]);

  const selected = useMemo(
    () => roles.find((r) => r.id === selectedId) || null,
    [roles, selectedId]
  );

  const toggleSelectRole = (r) => {
    setSelectedId((current) => (current === r.id ? null : r.id));
  };

  const exportCSV = () => {
    const rows = [
      ["Role Name", "Type", "Users", "Description", "Status"],
      ...filtered.map((role) => [
        role.name,
        role.type,
        role.users,
        role.description,
        role.status,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "roles-and-permissions.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Roles exported successfully.");
  };

  /**
   * Endpoint 3: POST /api/admin/roles
   * Creates a role and its permissions
   * Uses .then(), .catch(), .finally()
   */
  const handleCreateRole = (form) => {
    apiCreateRole(form)
      .then((newRole) => {
        if (newRole) {
          setSelectedId(newRole.id);
        }
      })
      .catch((err) => {
        console.error("Create role failed:", err);
      })
      .finally(() => {
        setCreateOpen(false);
      });
  };

  /**
   * Endpoint 4 & 5: PUT /api/admin/roles/{id} / permissions
   * Uses .then(), .catch(), .finally()
   */
  const handleSaveRole = (updated) => {
    if (editRole) {
      apiUpdateRole(updated.rawId, updated)
        .then(() => {})
        .catch((err) => {
          console.error("Update role failed:", err);
        })
        .finally(() => {
          setEditRole(null);
        });
    } else if (permissionsRole) {
      apiUpdateRolePermissions(updated.rawId, updated.permissions)
        .then(() => {})
        .catch((err) => {
          console.error("Update permissions failed:", err);
        })
        .finally(() => {
          setPermissionsRole(null);
        });
    }
  };

  /**
   * Endpoint 6: POST /api/admin/roles/{id}/duplicate
   * Uses .then(), .catch(), .finally()
   */
  const handleDuplicateRole = (role) => {
    apiDuplicateRole(role.rawId, role.name)
      .then((copy) => {
        if (copy) {
          setSelectedId(copy.id);
        }
      })
      .catch((err) => {
        console.error("Duplicate role failed:", err);
      })
      .finally(() => {
        // Complete duplicate role action
      });
  };

  /**
   * Endpoint 7: PUT /api/admin/roles/{id}/status
   * Uses .then(), .catch(), .finally()
   */
  const confirmStatusChange = () => {
    const role = statusRole;
    if (!role) return;
    const nextStatus = role.status === "Active" ? "INACTIVE" : "ACTIVE";
    apiUpdateRoleStatus(role.rawId, nextStatus, role.name)
      .then(() => {})
      .catch((err) => {
        console.error("Status update failed:", err);
      })
      .finally(() => {
        setStatusRole(null);
      });
  };

  /**
   * Endpoint 8: DELETE /api/admin/roles/{id}
   * Uses .then(), .catch(), .finally()
   */
  const confirmDeleteRole = (role) => {
    if (!role) return;
    apiDeleteRole(role.rawId, role.name)
      .then(() => {
        if (selectedId === role.id) {
          setSelectedId(null);
        }
      })
      .catch((err) => {
        console.error("Delete role failed:", err);
      })
      .finally(() => {
        setDeleteRoleTarget(null);
      });
  };

  const bulkOptions = [
    {
      label: "Activate Selected",
      action: () => {
        if (selectedRowIds.length === 0) {
          showToast("Please select roles first.");
          return;
        }
        const rawIds = roles
          .filter((r) => selectedRowIds.includes(r.id))
          .map((r) => r.rawId);
        apiBulkUpdateStatus(rawIds, "ACTIVE")
          .then(() => {})
          .catch((err) => {
            console.error("Bulk activate failed:", err);
          })
          .finally(() => {
            setSelectedRowIds([]);
          });
      },
    },
    {
      label: "Deactivate Selected",
      action: () => {
        if (selectedRowIds.length === 0) {
          showToast("Please select roles first.");
          return;
        }
        const rawIds = roles
          .filter((r) => selectedRowIds.includes(r.id))
          .map((r) => r.rawId);
        apiBulkUpdateStatus(rawIds, "INACTIVE")
          .then(() => {})
          .catch((err) => {
            console.error("Bulk deactivate failed:", err);
          })
          .finally(() => {
            setSelectedRowIds([]);
          });
      },
    },
    {
      label: "Export Selected",
      action: () => {
        if (selectedRowIds.length === 0) {
          showToast("Please select roles first.");
          return;
        }
        const selectedRoles = roles.filter((r) => selectedRowIds.includes(r.id));
        const rows = [
          ["Role Name", "Type", "Users", "Description", "Status"],
          ...selectedRoles.map((role) => [
            role.name,
            role.type,
            role.users,
            role.description,
            role.status,
          ]),
        ];
        const csv = rows
          .map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(","))
          .join("\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "selected-roles.csv";
        a.click();
        URL.revokeObjectURL(url);
        showToast(`${selectedRowIds.length} selected roles exported.`);
        setSelectedRowIds([]);
      },
    },
  ];

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',system-ui,sans-serif]">
      {/* Header */}
      <RolesPermissionsPageHeader
        onExport={exportCSV}
        onCreateRole={() => navigate("/roles-permissions/create")}
      />

      {/* KPI Cards */}
      <RolesPermissionsKpis kpis={kpis} loading={loading} />

      {/* Main Grid: Full Table when unselected; Splits to 2 columns when a role is selected */}
      <section
        className={`grid grid-cols-1 gap-4 items-start mb-4 transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          selected
            ? "min-[1201px]:grid-cols-[minmax(0,1.65fr)_minmax(330px,0.75fr)]"
            : ""
        }`}
      >
        <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden m-0">
          <RolesPermissionsFilters
            tabs={tabs}
            activeTab={tab}
            onTabChange={setTab}
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            type={type}
            onTypeChange={setType}
            onApplyFilters={() => showToast("Filter options applied.")}
          />

          <RolesPermissionsBulkActions
            allSelected={filtered.length > 0 && selectedRowIds.length === filtered.length}
            selectedCount={selectedRowIds.length}
            totalCount={filtered.length}
            onToggleSelectAll={(e) =>
              setSelectedRowIds(e.target.checked ? filtered.map((r) => r.id) : [])
            }
            onClearSelection={() =>
              selectedRowIds.length > 0 ? setSelectedRowIds([]) : showToast("No roles selected.")
            }
            bulkOptions={bulkOptions}
          />

          <RolesPermissionsTable
            roles={filtered}
            selectedId={selectedId}
            selectedRowIds={selectedRowIds}
            loading={loading}
            rowMenuOpenId={rowMenuOpenId}
            onToggleSelectRow={(id, checked) =>
              setSelectedRowIds((curr) =>
                checked ? [...curr, id] : curr.filter((item) => item !== id)
              )
            }
            onToggleSelectAll={(e) =>
              setSelectedRowIds(e.target.checked ? filtered.map((r) => r.id) : [])
            }
            onToggleSelectRole={toggleSelectRole}
            onEditRole={(r) => navigate(`/roles-permissions/edit/${r.id || r.name}`, { state: { role: r } })}
            onDuplicateRole={handleDuplicateRole}
            onToggleStatus={(r) => setStatusRole(r)}
            onDeleteRole={(r) => setDeleteRoleTarget(r)}
            onToggleRowMenu={(id) => setRowMenuOpenId((curr) => (curr === id ? null : id))}
          />
        </div>

        {/* Side Details Drawer (Desktop/Tablet) */}
        <AnimatePresence>
          {selected && (
            <RoleDetails
              role={selected}
              onClose={() => setSelectedId(null)}
              onEditPermissions={(r) => setPermissionsRole(r)}
              onToggleStatus={(r) => setStatusRole(r)}
              onDuplicate={handleDuplicateRole}
              onEdit={(r) => {
                const target = r || selected;
                setSelectedId(null);
                navigate(`/roles-permissions/edit/${target.id || target.name}`, { state: { role: target } });
              }}
              onDelete={(r) => setDeleteRoleTarget(r)}
            />
          )}
        </AnimatePresence>
      </section>

      {/* Performance Summary Grid (Below Table) */}
      <RolesPermissionsSummaryGrid
        loading={loading}
        permissions={permissionDistribution}
        usages={roleUsage}
        activities={[]}
        onViewAllPermissions={() => showToast("Showing all permissions.")}
        onViewAllUsage={() => showToast("Showing all usage distribution.")}
        onViewAllActivities={() => showToast("Showing all activities.")}
      />

      {/* Create Role Modal */}
      <AnimatePresence>
        {createOpen && (
          <CreateRoleModal onClose={() => setCreateOpen(false)} onCreate={handleCreateRole} />
        )}
      </AnimatePresence>

      {/* Edit Role Modal */}
      <AnimatePresence>
        {editRole && (
          <EditRoleModal
            role={editRole}
            onClose={() => setEditRole(null)}
            onSave={handleSaveRole}
          />
        )}
      </AnimatePresence>

      {/* Permissions Modal */}
      <AnimatePresence>
        {permissionsRole && (
          <PermissionsModal
            role={permissionsRole}
            onClose={() => setPermissionsRole(null)}
            onSave={handleSaveRole}
          />
        )}
      </AnimatePresence>

      {/* Confirm Status Modal */}
      <AnimatePresence>
        {statusRole && (
          <ConfirmStatusModal
            role={statusRole}
            onClose={() => setStatusRole(null)}
            onConfirm={confirmStatusChange}
          />
        )}
      </AnimatePresence>

      {/* Delete Role Modal */}
      <AnimatePresence>
        {deleteRoleTarget && (
          <DeleteRoleModal
            role={deleteRoleTarget}
            onClose={() => setDeleteRoleTarget(null)}
            onConfirm={confirmDeleteRole}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <RolesPermissionsToast toast={localToast || contextToast} />
    </div>
  );
}
