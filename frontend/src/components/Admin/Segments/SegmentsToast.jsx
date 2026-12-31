import React from "react";
import MasterToast from "../Universal/MasterToast";

export default function SegmentsToast({ message, toast, onClose }) {
  return <MasterToast toast={toast || message} onClose={onClose} duration={3000} />;
}
