import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
export const adminTopbarCss = "";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiBell, FiChevronDown, FiLogOut, FiMenu, FiPlus,
  FiSearch, FiSettings
} from "react-icons/fi";

import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import { useAdminDashboard } from "../../../context/AdminDashboardContext";
import { useAdminLayout } from "./AdminLayoutContext";

// "New" dropdown items. Paths match the routes defined in App.jsx.
const QUICK_ACTIONS = [
  { label: "Add Product", path: "/products/new" },
  { label: "Create Order", path: "/orders/create" },
  { label: "Add Banner", path: "/banners/add" },
  { label: "Create Coupon", path: "/coupons/add" },
  { label: "Adjust Inventory", path: "/inventory/new" },
];

export default function AdminTopbar({
  onToggleSidebar,
  onToggleMenu,
  desktopSidebarOpen = true
}) {
  const isInsideLayout = useAdminLayout();
  const navigate = useNavigate();

  const { userName, userRole, logout } = useHeaderFooter();
  const dashContext = useAdminDashboard();

  const [quick, setQuick] = useState(false);
  const [notes, setNotes] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const quickRef = useRef(null);
  const notesRef = useRef(null);
  const profileRef = useRef(null);

  // Dynamic notifications from context or store health alerts
  const realNotifs = dashContext?.unreadNotifications || [];
  const health = dashContext?.storeHealth;

  const fallbackAlerts = [];

  if (health?.lowStockProducts > 0) {
    fallbackAlerts.push([
      "Low stock alert",
      `${health.lowStockProducts} products need attention`
    ]);
  }

  if (health?.pendingReturns > 0) {
    fallbackAlerts.push([
      "Pending returns",
      `${health.pendingReturns} returns waiting for review`
    ]);
  }

  if (health?.pendingOrders > 0) {
    fallbackAlerts.push([
      "Pending orders",
      `${health.pendingOrders} orders awaiting fulfillment`
    ]);
  }

  const notificationItems =
    realNotifs.length > 0
      ? realNotifs.map((n) => [
          n.title || "Alert",
          n.message || "Notification received"
        ])
      : fallbackAlerts;

  const displayCount =
    (dashContext?.unreadNotificationsCount || 0) > 0
      ? dashContext.unreadNotificationsCount
      : notificationItems.length;

  const handleMarkRead = () => {
    if (dashContext?.markNotificationsAsRead) {
      dashContext.markNotificationsAsRead();
    }

    setNotes(false);
  };

  // Close any open dropdown when clicking outside of it
  useEffect(() => {
    if (!quick && !notes && !profileOpen) return undefined;

    const handleClickOutside = (e) => {
      if (quick && quickRef.current && !quickRef.current.contains(e.target)) {
        setQuick(false);
      }
      if (notes && notesRef.current && !notesRef.current.contains(e.target)) {
        setNotes(false);
      }
      if (
        profileOpen &&
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [quick, notes, profileOpen]);

  if (isInsideLayout) {
    return null;
  }

  const toggleHandler = onToggleSidebar || onToggleMenu;

  const handleQuickAction = (path) => {
    setQuick(false);
    navigate(path);
  };

  const handleLogout = () => {
    setProfileOpen(false);

    if (logout) {
      logout();
    } else {
      sessionStorage.removeItem("amihive_auth");
    }

    navigate("/login", { replace: true });
  };

  const displayName = userName || "Admin";
  const displayRole = userRole || "Administrator";

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "AD";

  const dropdownAnimation = {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: 0.18 }
  };

  const dropdownClass = `
    absolute right-0 top-[calc(100%+8px)] z-[100]
    w-[280px] rounded-xl border border-[#c2c6d5]
    bg-white p-2
    shadow-[0_18px_50px_rgba(25,27,35,0.15)]
  `;

  const dropdownButtonClass = `
    flex h-10 w-full items-center gap-[10px]
    rounded-lg border-0 bg-transparent px-3
    text-left text-[13px] font-bold text-[#191b23]
    transition-colors duration-150
    hover:bg-[#f3f3fe]
  `;

  return (
    <header
      className="
        sticky top-0 z-50
        flex h-[68px] items-center gap-[14px]
        border-b border-[#c2c6d5]/55
        bg-white/[0.95] px-6
        font-['Manrope',system-ui,sans-serif]
        backdrop-blur-[16px]

        max-[640px]:h-[60px]
        max-[640px]:gap-[6px]
        max-[640px]:px-[10px]
      "
    >

      {/* Menu Toggle */}
      <button
        className={`
          grid h-[42px] w-[42px] shrink-0
          place-items-center rounded-[10px]
          border border-[#c2c6d5]
          bg-white text-[20px] text-[#191b23]
          transition-colors duration-[180ms]
          hover:bg-[#f3f3fe]

          max-[640px]:!grid
          max-[640px]:!h-9
          max-[640px]:!w-9
          max-[640px]:!rounded-lg
          max-[640px]:!text-[18px]

          ${desktopSidebarOpen ? "max-[1049px]:grid hidden" : "grid"}
        `}
        onClick={toggleHandler}
        title="Toggle Navigation Menu"
      >
        <FiMenu />
      </button>

      {/* Global Search */}
      <label
        className="
          flex h-[42px] w-[min(520px,42vw)]
          items-center gap-[10px]
          rounded-[10px] border border-[#c2c6d5]
          bg-white px-[14px]

          max-[640px]:h-9
          max-[640px]:w-auto
          max-[640px]:min-w-0
          max-[640px]:flex-[1_1_auto]
          max-[640px]:gap-[6px]
          max-[640px]:rounded-lg
          max-[640px]:px-2

          [&>svg]:shrink-0
          [&>svg]:text-[17px]
          [&>svg]:text-[#424753]
          max-[640px]:[&>svg]:text-[15px]
        "
      >
        <FiSearch />

        <input
          placeholder="Search..."
          className="
            min-w-0 flex-1
            border-0 bg-transparent
            text-[13px] font-semibold
            text-[#191b23] outline-none
            placeholder:text-[#737785]

            max-[640px]:text-xs
          "
        />

        <kbd
          className="
            rounded-[5px] bg-[#ededf8]
            px-[6px] py-[3px]
            font-['Manrope',system-ui,sans-serif]
            text-[10px] font-bold text-[#737785]

            max-[640px]:hidden
          "
        >
        </kbd>
      </label>

      {/* Topbar Actions */}
      <div
        className="
          ml-auto flex shrink-0
          items-center gap-[10px]

          max-[640px]:gap-[5px]
        "
      >

        {/* Quick Add */}
        <div className="relative" ref={quickRef}>

          <button
            className="
              flex h-[42px] items-center justify-center
              gap-2 rounded-[10px] border-0
              bg-[#FD661D] px-4
              text-[13px] font-extrabold text-white
              shadow-[0_4px_12px_rgba(253,102,29,0.25)]
              transition-colors duration-[180ms]
              hover:bg-[#e05510]

              [&>svg]:shrink-0
              [&>svg]:text-[17px]

              max-[640px]:!h-9
              max-[640px]:!w-9
              max-[640px]:!justify-center
              max-[640px]:!rounded-lg
              max-[640px]:!px-0
            "
            onClick={() => {
              setQuick((v) => !v);
              setNotes(false);
              setProfileOpen(false);
            }}
            title="New Action"
          >
            <FiPlus />

            <span className="max-[640px]:hidden">
              New
            </span>

            <FiChevronDown className="new-chevron max-[640px]:hidden" />
          </button>

          <AnimatePresence>
            {quick && (
              <motion.div
                {...dropdownAnimation}
                className={dropdownClass}
              >
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className={dropdownButtonClass}
                    onClick={() => handleQuickAction(action.path)}
                  >
                    {action.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Notifications */}
        <div className="relative" ref={notesRef}>

          <button
            className="
              relative grid h-[42px] w-[42px]
              place-items-center rounded-[10px]
              border border-[#c2c6d5]
              bg-white text-[18px] text-[#191b23]
              transition-colors duration-[180ms]
              hover:bg-[#f3f3fe]

              max-[640px]:!h-9
              max-[640px]:!w-9
              max-[640px]:!rounded-lg
              max-[640px]:!text-base
            "
            onClick={() => {
              setNotes((v) => !v);
              setQuick(false);
              setProfileOpen(false);
            }}
            title="Notifications"
          >
            <FiBell />

            {displayCount > 0 && (
              <span
                className="
                  absolute -right-[2px] -top-[2px]
                  grid h-[18px] min-w-[18px]
                  place-items-center rounded-full
                  border-2 border-white
                  bg-[#D32F2F] px-1
                  text-[9px] font-extrabold text-white
                "
              >
                {displayCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notes && (
              <motion.div
                {...dropdownAnimation}
                className={dropdownClass}
              >

                {/* Notification Heading */}
                <div
                  className="
                    mb-[6px] flex items-center
                    justify-between border-b border-[#ededf8]
                    px-[10px] py-2
                  "
                >
                  <strong className="
                    text-[13px] font-extrabold text-[#191b23]
                  ">
                    Notifications
                  </strong>

                  <button
                    className="
                      ml-auto border-0 bg-transparent p-0
                      text-[11.5px] font-extrabold
                      text-[#0056c3]
                      transition-colors
                      hover:bg-transparent hover:text-[#004094]
                      hover:underline
                    "
                    onClick={handleMarkRead}
                  >
                    Mark read
                  </button>
                </div>

                {/* Notification Items */}
                {notificationItems.length > 0 ? (
                  notificationItems.map(([a, b], idx) => (
                    <button
                      className="
                        flex w-full items-start gap-[10px]
                        rounded-lg border-0 bg-transparent
                        p-[10px] text-left
                        transition-colors
                        hover:bg-[#f3f3fe]
                      "
                      key={`${a}-${idx}`}
                      onClick={() => setNotes(false)}
                    >
                      <i className="
                        mt-[5px] h-2 w-2 shrink-0
                        rounded-full bg-[#FD661D]
                      " />

                      <div>
                        <strong className="
                          block text-xs font-extrabold
                          text-[#191b23]
                        ">
                          {a}
                        </strong>

                        <small className="
                          mt-[2px] block text-[11px]
                          font-medium text-[#424753]
                        ">
                          {b}
                        </small>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="
                    p-4 text-center
                    text-xs text-[#737785]
                  ">
                    No new notifications
                  </div>
                )}

              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>

          <button
            className="
              flex cursor-pointer items-center
              gap-[10px] rounded-[10px]
              border-0 bg-transparent
              px-[6px] py-1
              transition-colors duration-[180ms]
              hover:bg-[#f3f3fe]

              max-[640px]:!p-0
            "
            onClick={() => {
              setProfileOpen((v) => !v);
              setQuick(false);
              setNotes(false);
            }}
            title="User Profile"
          >

            {/* Avatar */}
            <span
              className="
                grid h-9 w-9 shrink-0
                place-items-center rounded-full
                bg-[#004094]
                text-xs font-extrabold text-white

                max-[640px]:!h-[34px]
                max-[640px]:!w-[34px]
                max-[640px]:!text-[11px]
              "
            >
              {initials}
            </span>

            {/* User Information */}
            <span className="
              flex flex-col text-left
              max-[640px]:hidden
            ">
              <strong className="
                block text-[13px] font-extrabold
                leading-[1.2] text-[#191b23]
              ">
                {displayName}
              </strong>

              <small className="
                mt-px block text-[10.5px]
                font-semibold text-[#424753]
              ">
                {displayRole}
              </small>
            </span>

            <FiChevronDown
              className="
                text-sm text-[#424753]
                max-[640px]:hidden
              "
            />

          </button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                {...dropdownAnimation}
                className={`
                  ${dropdownClass}
                  !w-[200px]
                `}
              >

                <button
                  className={dropdownButtonClass}
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/settings");
                  }}
                >
                  <FiSettings />
                  Settings
                </button>

                <div className="
                  my-[6px] h-px bg-[#ededf8]
                " />

                <button
                  className="
                    flex h-10 w-full items-center
                    gap-[10px] rounded-lg border-0
                    bg-transparent px-3
                    text-left text-[13px] font-bold
                    text-[#D32F2F]
                    transition-colors
                    hover:bg-[#ffe2df]
                  "
                  onClick={handleLogout}
                >
                  <FiLogOut />
                  Logout
                </button>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </header>
  );
}