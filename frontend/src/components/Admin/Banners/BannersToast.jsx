import React from "react";
import MasterToast from "../Universal/MasterToast";

export default function BannersToast({ toast = null, onClose }) {
  return <MasterToast toast={toast} onClose={onClose} duration={3000} />;
}
