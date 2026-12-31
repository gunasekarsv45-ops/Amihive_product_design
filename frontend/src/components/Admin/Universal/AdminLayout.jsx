
import React, { useState, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import AdminCautionNotice from "./AdminCautionNotice";

import { AdminLayoutContext, useAdminLayout } from "./AdminLayoutContext";
import { StoreHealthProvider } from "../../../context/StoreHealthContext";
import { useAuth } from "../../../context/AuthContext";

// Backward compatibility
export { AdminLayoutContext, useAdminLayout };

function getActivePage(pathname) {
  if (pathname.includes("/404") || pathname.startsWith("/admin/404")) {
    return "404";
  }

  const pages = [
    ["/dashboard", "Dashboard"],
    ["/orders", "Orders"],
    ["/returns", "Returns"],
    ["/inventory", "Inventory"],
    ["/products", "Products"],
    ["/categories", "Categories"],
    ["/categorys", "Categories"],
    ["/subcategories", "Sub Category"],
    ["/sub-categories", "Sub Category"],
    ["/brands", "Brands"],
    ["/variants", "Variants"],
    ["/customers", "Customers"],
    ["/segments", "Segments"],
    ["/banners", "Banners"],
    ["/coupons", "Coupons"],
    ["/reviews", "Reviews"],
    ["/payments", "Payments"],
    ["/analytics", "Analytics"],
    ["/admin-users", "Admin Users"],
    ["/roles-permissions", "Roles & Permissions"],
    ["/settings", "Settings"],
    ["/customer-queries", "Customer Queries"],
    ["/legal-faqs", "Legal & FAQs"],
    ["/integrations", "Integrations"],
  ];

  return (
    pages.find(([path]) => pathname.startsWith(path))?.[1] || "Dashboard"
  );
}

// Permission patterns
const WRITE_RE =
  /^(?:\+\s*|\*\s*)?(add|create|edit|update|save|import|archive|adjust|restock|refund|reply|approve|reject|publish|unpublish|activate|deactivate|assign|upload|duplicate|reconcile)\b/i;

const DELETE_RE =
  /^(?:\+\s*|\*\s*)?(delete|remove|discard)\b/i;

export default function AdminLayout({ children }) {
  const location = useLocation();
  const { role, getPageAccess } = useAuth();

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const contentRef = useRef(null);

  const activePage = getActivePage(location.pathname);

  // ADMIN has full access; STAFF has page-specific access
  const access = role === "STAFF" ? getPageAccess(activePage) : 3;

  // Close mobile menu after navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Desktop/mobile menu toggle
  const handleToggleMenu = () => {
    if (window.innerWidth < 1050) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  // Apply role-based button restrictions
  useEffect(() => {
    const node = contentRef.current;

    if (!node || access >= 3) return;

    const patterns = access >= 2 ? [DELETE_RE] : [WRITE_RE, DELETE_RE];

    let frame = 0;

    const lockButtons = () => {
      node.querySelectorAll("button:not([data-perm-locked])").forEach((btn) => {
        if (btn.disabled) return;

        const label = (
          btn.getAttribute("aria-label") ||
          btn.getAttribute("title") ||
          btn.textContent ||
          ""
        ).trim();

        if (!label || label.length > 40) return;
        if (!patterns.some((pattern) => pattern.test(label))) return;

        btn.disabled = true;
        btn.setAttribute("data-perm-locked", "1");
        btn.setAttribute("aria-disabled", "true");

        btn.setAttribute(
          "data-perm-title",
          btn.getAttribute("title") || ""
        );

        btn.setAttribute(
          "title",
          "Your role does not allow this action"
        );
      });
    };

    const scheduleLock = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(lockButtons);
    };

    lockButtons();

    const observer = new MutationObserver(scheduleLock);

    observer.observe(node, {
      childList: true,
      subtree: true,
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();

      node.querySelectorAll("button[data-perm-locked]").forEach((btn) => {
        btn.disabled = false;
        btn.removeAttribute("data-perm-locked");
        btn.removeAttribute("aria-disabled");

        const originalTitle = btn.getAttribute("data-perm-title");

        if (originalTitle) {
          btn.setAttribute("title", originalTitle);
        } else {
          btn.removeAttribute("title");
        }

        btn.removeAttribute("data-perm-title");
      });
    };
  }, [access, location.pathname]);

  return (
    <StoreHealthProvider>
      <div className="admin-master-shell relative flex min-h-screen w-full bg-[#FAF8FF] text-[#191b23] font-['Manrope',system-ui,-apple-system,sans-serif]">

        {/* Desktop Sidebar */}
        <div
          className={`desktop-sidebar-wrapper w-64 shrink-0 transition-all duration-300 ease-in-out max-[1050px]:!hidden ${
            desktopSidebarOpen ? "" : "is-closed"
          }`}
        >
          <AdminSidebar
            activePage={activePage}
            onClose={() => setDesktopSidebarOpen(false)}
          />
        </div>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div>
              <motion.button
                type="button"
                aria-label="Close menu"
                className="mobile-backdrop fixed inset-0 z-[99] cursor-pointer border-0 bg-[#191b23]/55 backdrop-blur-[4px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
              />

              <AdminSidebar
                activePage={activePage}
                mobile
                onClose={() => setMobileMenuOpen(false)}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Main Layout */}
        <div className="admin-master-main flex min-w-0 flex-1 flex-col">

          {/* Universal Topbar */}
          <AdminTopbar
            onToggleSidebar={handleToggleMenu}
            onToggleMenu={handleToggleMenu}
            desktopSidebarOpen={desktopSidebarOpen}
          />

          {/* Caution Notice */}
          <AdminCautionNotice
            activePage={activePage}
            pathname={location.pathname}
          />

          {/* Staff Access Information */}
          {role === "STAFF" && access === 1 && (
            <div className="mx-[18px] mt-[10px] rounded-[10px] border border-[#f5d98b] bg-[#fff7e0] px-[14px] py-[9px] text-[12.5px] font-bold text-[#8a5a00]">
              Read-only access: you can view this page but cannot add, edit or delete.
            </div>
          )}

          {role === "STAFF" && access === 2 && (
            <div className="mx-[18px] mt-[10px] rounded-[10px] border border-[#f5d98b] bg-[#fff7e0] px-[14px] py-[9px] text-[12.5px] font-bold text-[#8a5a00]">
              Write access: you can add and edit on this page but cannot delete.
            </div>
          )}

          {/* Route Content */}
          <div
            ref={contentRef}
            className="
              admin-master-content
              flex min-w-0 flex-1 flex-col

              [&_.desktop-sidebar-wrapper]:!hidden
              [&_.desktop-sidebar-wrapper]:!w-0
              [&_.desktop-sidebar-wrapper]:!min-w-0
              [&_.desktop-sidebar-wrapper]:!max-w-0
              [&_.desktop-sidebar-wrapper]:!m-0
              [&_.desktop-sidebar-wrapper]:!p-0

              [&_.mobile-backdrop]:!hidden

              [&_.topbar]:!hidden
              [&_.topbar]:!h-0
              [&_.topbar]:!min-h-0
              [&_.topbar]:!m-0
              [&_.topbar]:!p-0
              [&_.topbar]:!border-0

              [&_button[data-perm-locked]]:!cursor-not-allowed
              [&_button[data-perm-locked]]:!opacity-45
            "
          >
            <AdminLayoutContext.Provider value={true}>
              {children || <Outlet />}
            </AdminLayoutContext.Provider>
          </div>
        </div>
      </div>
    </StoreHealthProvider>
  );
}
