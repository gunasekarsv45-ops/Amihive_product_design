import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import AddUserModal from "../../../components/Admin/AdminUsers/AddUserModal";
import EditUserModal from "../../../components/Admin/AdminUsers/EditUserModal";
import { AdminUsersProvider, useAdminUsers } from "../../../context/AdminUsersContext";

function AdminUserFormPageInner({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { users, addUser, editUser } = useAdminUsers();

  const existingUser = useMemo(() => {
    if (location.state?.user) return location.state.user;
    if (!id) return null;
    return users.find((u) => String(u.id) === String(id) || String(u.rawId) === String(id)) || null;
  }, [location.state, id, users]);

  if (mode === "edit" || id) {
    return (
      <EditUserModal
        key={existingUser?.id || id || "edit-user"}
        isPage
        user={existingUser}
        onClose={() => navigate("/admin-users")}
        onSave={async (userId, payload) => {
          await editUser(userId || existingUser?.rawId || existingUser?.id || id, payload);
          navigate("/admin-users");
        }}
      />
    );
  }

  return (
    <AddUserModal
      isPage
      onClose={() => navigate("/admin-users")}
      onAdd={async (payload) => {
        await addUser(payload);
        navigate("/admin-users");
      }}
    />
  );
}

export default function AdminUserFormPage({ mode = "add" }) {
  return (
    <AdminUsersProvider>
      <AdminUserFormPageInner mode={mode} />
    </AdminUsersProvider>
  );
}
