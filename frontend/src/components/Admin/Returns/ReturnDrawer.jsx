import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";

export default function ReturnDrawer({
  drawer,
  onClose,
  onUpdateStatus,
  onToast,
}) {
  return (
    <AnimatePresence>
      {drawer && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.2 }}
        >
          <IntegrationDetailsDrawer
            item={drawer}
            title="Return Details"
            onClose={onClose}
            onEdit={() => {
              if (onUpdateStatus) {
                onUpdateStatus(drawer);
              }
            }}
            onToast={onToast}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
