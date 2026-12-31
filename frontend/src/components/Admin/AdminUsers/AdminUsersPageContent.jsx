import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import AdminUsersPageHeader from "./AdminUsersPageHeader";
import AdminUsersKpis from "./AdminUsersKpis";
import AdminUsersFilters from "./AdminUsersFilters";
import AdminUsersBulkActions from "./AdminUsersBulkActions";
import AdminUsersTable from "./AdminUsersTable";
import AdminUsersUserDetails from "./AdminUsersUserDetails";
import AdminUsersSummaryGrid from "./AdminUsersSummaryGrid";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import UserCautionModal from "./UserCautionModal";
import AdminUsersToast from "./AdminUsersToast";
import { useAdminUsers } from "../../../context/AdminUsersContext";

export default function AdminUsersPageContent() {
  const {
    users,
    roles,
    loading,
    toast,
    showToast,
    addUser,
    updateUser,
    demoteUser,
    kpis,
    roleDistribution,
  } = useAdminUsers();

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 1050 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1050);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const navigate = useNavigate();
  const [tab, setTab] = useState("All Users");
  const [role, setRole] = useState("All Roles");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [rowMenuOpenId, setRowMenuOpenId] = useState(null);

  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [userCaution, setUserCaution] = useState(null);

  // Dynamic status tab counts from actual users list
  const tabs = useMemo(() => {
    const all = users.length;
    const active = users.filter((u) => !u.isBlocked).length;
    const inactive = users.filter((u) => u.isBlocked).length;
    return [
      ["All Users", all],
      ["Active", active],
      ["Inactive", inactive],
    ];
  }, [users]);

  const filtered = useMemo(() => {
    return users.filter((user) => {
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        (user.name && user.name.toLowerCase().includes(q)) ||
        (user.email && user.email.toLowerCase().includes(q)) ||
        (user.role && user.role.toLowerCase().includes(q)) ||
        (user.mobile && user.mobile.includes(q));

      const tabOk =
        tab === "All Users" ||
        (tab === "Active" && !user.isBlocked) ||
        (tab === "Inactive" && user.isBlocked);

      const roleOk =
        role === "All Roles" ||
        String(user.role).toLowerCase() === String(role).toLowerCase();

      return searchOk && tabOk && roleOk;
    });
  }, [users, search, tab, role]);

  const selected = useMemo(
    () => users.find((u) => u.id === selectedId) || null,
    [users, selectedId]
  );

  const toggleSelectUser = (u) => {
    setSelectedId((current) => (current === u.id ? null : u.id));
  };

  const exportCSV = () => {
    const rows = [
      ["User ID", "Name", "Email", "Mobile", "Role", "Status"],
      ...filtered.map((u) => [
        u.id,
        u.name,
        u.email,
        u.mobile || "",
        u.role,
        u.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `amihive-staff-users-${dateFilter.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Staff users exported successfully.");
  };

  const handleRemoveAccess = (userToRemove) => {
    if (!userToRemove) return;
    setUserCaution({ user: userToRemove, action: "remove-access" });
  };

  const handleToggleStatus = (userToToggle) => {
    if (!userToToggle) return;
    const action = userToToggle.status === "Active" ? "deactivate" : "activate";
    setUserCaution({ user: userToToggle, action });
  };

  const confirmUserCaution = () => {
    if (!userCaution) return;
    const { user, action } = userCaution;
    const targetId = user.rawId || user.id;

    if (action === "remove-access" || action === "deactivate") {
      demoteUser(targetId)
        .then(() => {
          if (selectedId === user.id) {
            setSelectedId(null);
          }
        })
        .catch((err) => {
          console.error(`Failed to ${action} staff member:`, err);
        })
        .finally(() => {
          setUserCaution(null);
        });
    } else {
      showToast(`${user.name || "User"} activated successfully.`);
      setUserCaution(null);
    }
  };

  const bulkOptions = [
    {
      label: "Export Selected",
      action: () => {
        if (selectedRowIds.length === 0) {
          showToast("Please select users first.");
          return;
        }
        const selectedUsers = users.filter((u) => selectedRowIds.includes(u.id));
        const rows = [
          ["User ID", "Name", "Email", "Mobile", "Role", "Status"],
          ...selectedUsers.map((u) => [
            u.id,
            u.name,
            u.email,
            u.mobile || "",
            u.role,
            u.status,
          ]),
        ];
        const csv = rows
          .map((row) =>
            row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(",")
          )
          .join("\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "selected-staff-users.csv";
        a.click();
        URL.revokeObjectURL(url);
        showToast(`${selectedRowIds.length} staff users exported.`);
        setSelectedRowIds([]);
      },
    },
  ];

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',system-ui,sans-serif]">
      {/* Page Header */}
      <AdminUsersPageHeader
        onExport={exportCSV}
        onAddUser={() => navigate("/admin-users/add")}
      />

      {/* KPI Section */}
      <AdminUsersKpis kpis={kpis} loading={loading} />

      {/* Main Grid: Full-width Table when unselected; Splits to 2 columns when a user is selected */}
      <section
        className={`grid grid-cols-1 gap-4 items-start mb-4 transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          selected && !isMobile
            ? "min-[1201px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
            : ""
        }`}
      >
        <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-visible m-0">
          <AdminUsersFilters
            tabs={tabs}
            activeTab={tab}
            onTabChange={setTab}
            search={search}
            onSearchChange={setSearch}
            role={role}
            onRoleChange={setRole}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            onApplyFilters={() => showToast("Filter options applied.")}
          />

          {/* Selection Bar matching Orders & Inventory pages */}
          <AdminUsersBulkActions
            allSelected={filtered.length > 0 && selectedRowIds.length === filtered.length}
            selectedCount={selectedRowIds.length}
            totalCount={filtered.length}
            onToggleSelectAll={(e) =>
              setSelectedRowIds(e.target.checked ? filtered.map((u) => u.id) : [])
            }
            onClearSelection={() =>
              selectedRowIds.length > 0 ? setSelectedRowIds([]) : showToast("No users selected.")
            }
            bulkOptions={bulkOptions}
          />

          {/* Desktop Table, Mobile Cards, & Pagination */}
          <AdminUsersTable
            users={filtered}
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
              setSelectedRowIds(e.target.checked ? filtered.map((u) => u.id) : [])
            }
            onToggleSelectUser={toggleSelectUser}
            onEditUser={(u) => navigate(`/admin-users/edit/${u.rawId || u.id}`, { state: { user: u } })}
            onToggleStatus={handleToggleStatus}
            onResendInvitation={() => showToast("Staff accounts are active directly upon creation.")}
            onToggleRowMenu={(id) => setRowMenuOpenId((curr) => (curr === id ? null : id))}
          />
        </div>

        {/* Side Details Card (Desktop) */}
        <AnimatePresence>
          {selected && !isMobile && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <AdminUsersUserDetails
                user={selected}
                roles={roles}
                onClose={() => setSelectedId(null)}
                onDemote={handleRemoveAccess}
                onResetPassword={() => showToast(`Password reset link sent to ${selected.email}.`)}
                onEdit={(u) => {
                  const target = u || selected;
                  setSelectedId(null);
                  navigate(`/admin-users/edit/${target.rawId || target.id}`, { state: { user: target } });
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Performance & Summary Grid (Positioned Below Table) */}
      <AdminUsersSummaryGrid
        loading={loading}
        roles={roleDistribution}
        activities={[]}
        onViewAllRoles={() => showToast("Showing all staff roles.")}
        onViewAllActivity={() => showToast("Showing all activity.")}
      />

      {/* Add User Modal */}
      <AnimatePresence>
        {addOpen && (
          <AddUserModal onClose={() => setAddOpen(false)} onAdd={addUser} />
        )}
      </AnimatePresence>

      {/* Edit User Modal */}
      <AnimatePresence>
        {editUser && (
          <EditUserModal
            user={editUser}
            onClose={() => setEditUser(null)}
            onSave={updateUser}
          />
        )}
      </AnimatePresence>

      {/* Mobile User Details Modal Popup */}
      <AnimatePresence>
        {selected && isMobile && (
          <motion.div
            className="fixed inset-0 grid place-items-center p-4 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] max-md:p-2.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              className="w-[min(520px,100%)] max-h-[88vh] overflow-y-auto p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] font-['Manrope',system-ui,sans-serif] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              initial={{ y: 20, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <AdminUsersUserDetails
                user={selected}
                roles={roles}
                onClose={() => setSelectedId(null)}
                onDemote={handleRemoveAccess}
                onResetPassword={() => showToast(`Password reset link sent to ${selected.email}.`)}
                onEdit={(u) => {
                  const target = u || selected;
                  setSelectedId(null);
                  navigate(`/admin-users/edit/${target.rawId || target.id}`, { state: { user: target } });
                }}
                isModal
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remove Access / Deactivate User Caution Modal */}
      <AnimatePresence>
        {userCaution && (
          <UserCautionModal
            user={userCaution.user}
            action={userCaution.action}
            onClose={() => !loading && setUserCaution(null)}
            onConfirm={confirmUserCaution}
            updating={loading}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AdminUsersToast toast={toast?.message || toast} />
    </div>
  );
}
