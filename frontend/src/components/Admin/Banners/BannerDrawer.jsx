import React from "react";
import { motion } from "framer-motion";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";

export default function BannerDrawer({ banner, onClose, onEdit, onArchive }) {
  if (!banner) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-[#10172f]/45 backdrop-blur-[2px] z-[105]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          right: 20,
          top: 20,
          bottom: 20,
          zIndex: 120,
          width: "min(440px, 90vw)",
        }}
      >
        <IntegrationDetailsDrawer
          item={banner}
          title="Banner Details"
          onClose={onClose}
          onEdit={() => onEdit(banner)}
        />
      </motion.div>
    </motion.div>
  );
}
