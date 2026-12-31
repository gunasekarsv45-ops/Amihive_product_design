import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import CreateRoleModal from "../../../components/Admin/RolesPermissions/CreateRoleModal";
import EditRoleModal from "../../../components/Admin/RolesPermissions/EditRoleModal";
import { AdminRolesProvider, useAdminRoles } from "../../../context/AdminRolesContext";

function RoleFormPageInner({ mode = "create" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { roles, createRole, updateRole } = useAdminRoles();

  const existingRole = useMemo(() => {
    if (location.state?.role) return location.state.role;
    if (!id) return null;
    return roles.find((r) => String(r.id) === String(id) || String(r.name).toLowerCase() === String(id).toLowerCase()) || null;
  }, [location.state, id, roles]);

  if (mode === "edit" || id) {
    if (!existingRole) {
      return (
        <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-8 text-center text-sm text-[#5a6272]">
          Role not found.
        </div>
      );
    }
    return (
      <EditRoleModal
        key={existingRole?.id || id || "edit-role"}
        isPage
        role={existingRole}
        onClose={() => navigate("/roles-permissions")}
        onSave={async (payload) => {
          await updateRole(existingRole.id, payload);
          navigate("/roles-permissions");
        }}
      />
    );
  }

  return (
    <CreateRoleModal
      isPage
      onClose={() => navigate("/roles-permissions")}
      onCreate={async (payload) => {
        await createRole(payload);
        navigate("/roles-permissions");
      }}
    />
  );
}

export default function RoleFormPage({ mode = "create" }) {
  return (
    <AdminRolesProvider>
      <RoleFormPageInner mode={mode} />
    </AdminRolesProvider>
  );
}
