import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiAlertTriangle, FiX } from "react-icons/fi";

const CAUTION_MESSAGES = {
  Dashboard:
    "Real-time analytics, revenue summaries, and store activity feeds update live with active shopper checkout sessions.",
  Orders:
    "Modifying order fulfillment, delivery statuses, or customer shipping details immediately triggers live customer notifications and courier dispatch events.",
  Returns:
    "Approving or processing return requests automatically updates warehouse inventory levels and initiates customer refund workflows.",
  Inventory:
    "Direct stock quantity updates, reorder thresholds, and SKU status changes immediately alter product purchasing availability on the live storefront.",
  Products:
    "Price alterations, product catalogue visibility, and status updates apply immediately to live customer browsing and active cart sessions.",
  Customers:
    "Customer profile updates, security resets, and account status modifications take effect immediately across all active shopper sessions.",
  Segments:
    "Updating customer segment rules recalculates dynamic audience memberships, campaign targets, and promotional discount eligibility in real time.",
  Banners:
    "Changes to banner visibility, scheduling, and placements reflect live on the storefront immediately for all active shoppers.",
  Coupons:
    "Creating, pausing, or modifying coupon codes and discount thresholds directly alters promotional validation at live customer checkout.",
  Reviews:
    "Approving, moderating, or removing customer reviews alters public storefront ratings and product schema data immediately.",
  Payments:
    "Processing refunds or altering transaction statuses directly impacts settlement ledgers and communicates live with payment gateways.",
  Analytics:
    "Store performance reports, sales trends, and customer acquisition metrics contain confidential business intelligence.",
  "Admin Users":
    "Granting or revoking administrative credentials modifies employee system access privileges and audit trail logging immediately.",
  "Roles & Permissions":
    "Altering role permission matrices recalculates functional access capabilities for all assigned staff accounts instantaneously.",
  Settings:
    "Modifying store configurations, currency settings, shipping rules, or tax zones applies globally across all customer sessions.",
  Integrations:
    "Connecting, disconnecting, or altering API webhook integrations affects live third-party synchronization and automated store tasks.",
};

const DEFAULT_CAUTION =
  "Administrative modifications take effect immediately across the live storefront, customer database, and connected services.";

/**
 * Universal Admin Caution Notice Banner
 * Displayed across all admin pages to inform staff of live production implications.
 */
export default function AdminCautionNotice({ activePage, pathname }) {
  const location = useLocation();
  const currentPath = pathname || location.pathname;

  // Do not display caution notice on 404 or error pages
  if (activePage === "404" || currentPath.includes("404")) {
    return null;
  }

  // Determine message key from activePage prop or pathname fallback
  const resolvedKey =
    activePage ||
    Object.keys(CAUTION_MESSAGES).find((key) => {
      const slug = key.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return currentPath.includes(slug);
    }) ||
    "Dashboard";

  const cautionText = CAUTION_MESSAGES[resolvedKey] || DEFAULT_CAUTION;

  const storageKey = `admin_caution_dismissed_${resolvedKey.toLowerCase().replace(/\s+/g, "_")}`;

  const [dismissed, setDismissed] = useState(false);

  // Check sessionStorage on page change
  useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem(storageKey) === "true";
      setDismissed(isDismissed);
    } catch {
      setDismissed(false);
    }
  }, [storageKey]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(storageKey, "true");
    } catch {
      // Ignore storage errors in restricted iframe/private mode
    }
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          key={resolvedKey}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: "hidden" }}
          transition={{ duration: 0.2 }}
          className="admin-caution-banner-wrapper px-7 pt-4 pb-0 max-md:px-3.5 max-md:pt-3 w-full box-border"
        >
          <div className="bg-[#fff8eb] border border-[#fde4aa] rounded-xl p-3 px-4 flex items-center justify-between gap-3 text-[#7a4805] shadow-[0_2px_8px_rgba(245,158,11,0.06)]">
            <div className="flex items-center gap-2.5 text-[12.5px] font-medium leading-snug">
              <FiAlertTriangle className="text-[#d97706] text-base shrink-0" />
              <span>
                <strong>Caution:</strong> {cautionText}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-[#fef3c7] text-[#92400e] border border-[#fde68a] px-2 py-0.5 rounded-md hidden sm:inline-block">
                Live Production
              </span>
              <button
                type="button"
                onClick={handleDismiss}
                title="Dismiss notice"
                className="text-[#b45309] hover:text-[#78350f] hover:bg-[#fde68a]/50 p-1 rounded-md transition-colors cursor-pointer border-0 bg-transparent flex items-center justify-center"
                aria-label="Dismiss caution notice"
              >
                <FiX className="text-sm" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
