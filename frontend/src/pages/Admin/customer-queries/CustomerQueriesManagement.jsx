import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AdminSidebar from "../../../components/Admin/Universal/AdminSidebar";
import AdminTopbar from "../../../components/Admin/Universal/AdminTopbar";
import { CustomerQueriesPageContent } from "../../../components/Admin/CustomerQueries";
import { AdminSupportProvider } from "../../../context/AdminSupportContext";

export default function CustomerQueriesManagement() {
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggleMenu = () => {
    if (window.innerWidth <= 1050) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  return (
    <div className="customer-queries-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      <div className="flex min-h-screen bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <div
          className={`desktop-sidebar-wrapper w-64 shrink-0 transition-all duration-250 ease-in-out max-[1050px]:!hidden ${
            !desktopSidebarOpen ? "hidden" : ""
          }`}
        >
          <AdminSidebar
            activePage="Customer Queries"
            onClose={() => setDesktopSidebarOpen(false)}
          />
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <div>
              <motion.button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[90] border-0 cursor-pointer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
              />
              <AdminSidebar
                activePage="Customer Queries"
                mobile
                onClose={() => setMobileMenuOpen(false)}
              />
            </div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col min-w-0 bg-[#faf8ff] text-[#191b23]">
          <AdminTopbar
            onToggleSidebar={handleToggleMenu}
            onToggleMenu={handleToggleMenu}
            desktopSidebarOpen={desktopSidebarOpen}
          />
          <AdminSupportProvider>
            <CustomerQueriesPageContent />
          </AdminSupportProvider>
        </div>
      </div>
    </div>
  );
}
