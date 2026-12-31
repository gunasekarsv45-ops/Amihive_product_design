import React from "react";
import MasterToast from "../Universal/MasterToast";

export default function RolesPermissionsToast({ toast, onClose }) {
  return <MasterToast toast={toast} onClose={onClose} duration={3000} />;
}
