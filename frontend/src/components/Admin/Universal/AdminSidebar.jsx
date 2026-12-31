
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
export const adminSidebarCss = "";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiBarChart2, FiBox, FiCreditCard, FiExternalLink, FiHeadphones, FiHome,
  FiFileText, FiImage, FiLayers, FiPackage, FiRotateCcw, FiSettings, FiShield,
  FiShoppingBag, FiStar, FiTag, FiUser, FiUsers, FiX, FiSliders,
  FiChevronDown, FiFolder
} from "react-icons/fi";

import { useAdminDashboard } from "../../../context/AdminDashboardContext";
import { useStoreHealth } from "../../../context/StoreHealthContext";
import { useAuth } from "../../../context/AuthContext";
import { useAdminLayout } from "./AdminLayoutContext";

const navGroups = [
  ["Overview", [["Dashboard", FiHome, ""]]],
  ["Orders", [["Orders", FiShoppingBag, ""], ["Returns", FiRotateCcw, ""]]],
  [
    "Products",
    [
      ["Products", FiPackage, ""],
      [
        "Categories",
        FiLayers,
        "",
        [
          ["Sub Category", FiFolder, ""],
          ["Brands", FiTag, ""],
          ["Variants", FiSliders, ""]
        ]
      ],
      ["Inventory", FiBox, ""]
    ]
  ],
  ["Customers", [["Customers", FiUsers, ""], ["Segments", FiUser, ""]]],
  ["Marketing", [["Banners", FiImage, ""], ["Coupons", FiTag, ""], ["Reviews", FiStar, ""]]],
  ["Finance", [["Payments", FiCreditCard, ""], ["Analytics", FiBarChart2, ""]]],
  ["User Management", [["Admin Users", FiUsers, ""], ["Roles & Permissions", FiShield, ""]]],
  ["Customer Support", [["Customer Queries", FiHeadphones, ""], ["Legal & FAQs", FiFileText, ""]]],
  ["Store Settings", [["Settings", FiSettings, ""], ["Integrations", FiPackage, ""]]],
];

export default function AdminSidebar({
  activePage,
  mobile = false,
  onClose,
  onNavigate,
  health
}) {
  const isInsideLayout = useAdminLayout();
  const navigate = useNavigate();
  const dashContext = useAdminDashboard();
  const { getPageAccess } = useAuth();

  const [expandedItems, setExpandedItems] = useState(() => {
    const initial = {};
    if (activePage === "Categories" || activePage === "Sub Category" || activePage === "Sub Categories" || activePage === "Brands" || activePage === "Variants") {
      initial["Categories"] = true;
    }
    return initial;
  });

  useEffect(() => {
    setExpandedItems((prev) => {
      if (activePage === "Categories" || activePage === "Sub Category" || activePage === "Sub Categories" || activePage === "Brands" || activePage === "Variants") {
        return { ...prev, Categories: true };
      }
      return {};
    });
  }, [activePage]);

  let storeHealthContext = null;

  try {
    storeHealthContext = useStoreHealth();
  } catch {
    storeHealthContext = null;
  }

  if (isInsideLayout) {
    return null;
  }

  // ADMIN sees every page. Custom roles see pages with at least read access.
  const visibleGroups = navGroups
    .map(([label, items]) => {
      const filteredItems = items
        .map(([name, Icon, badge, subItems]) => {
          const hasParentAccess = getPageAccess(name) >= 1;
          const filteredSubItems = subItems
            ? subItems.filter(([subName]) => getPageAccess(subName) >= 1)
            : [];

          if (!hasParentAccess && filteredSubItems.length === 0) {
            return null;
          }

          return [name, Icon, badge, filteredSubItems];
        })
        .filter(Boolean);

      return [label, filteredItems];
    })
    .filter(([, items]) => items.length > 0);

  const effectiveHealth =
    health || storeHealthContext?.healthData || dashContext?.storeHealth;

  const statusRaw =
    storeHealthContext?.statusRaw ||
    (effectiveHealth?.overallStatus
      ? String(effectiveHealth.overallStatus).toUpperCase()
      : "EXCELLENT");

  const isOperational =
    storeHealthContext?.isOperational !== undefined
      ? storeHealthContext.isOperational
      : (statusRaw === "EXCELLENT" || statusRaw === "GOOD") &&
        effectiveHealth?.databaseConnected !== false;

  const statusLabel =
    storeHealthContext?.statusLabel ||
    (
      statusRaw === "EXCELLENT"
        ? "Excellent"
        : statusRaw === "GOOD"
        ? "Good"
        : statusRaw === "DEGRADED"
        ? "Degraded"
        : statusRaw === "DOWN"
        ? "Down"
        : "Excellent"
    );

  const statusColor =
    storeHealthContext?.statusColor ||
    (
      statusRaw === "EXCELLENT" || statusRaw === "GOOD"
        ? "#b7efc2"
        : statusRaw === "DEGRADED"
        ? "#fcd34d"
        : "#fca5a5"
    );

  const trackColor =
    storeHealthContext?.trackColor ||
    (
      statusRaw === "EXCELLENT" || statusRaw === "GOOD"
        ? "#2fd56b"
        : statusRaw === "DEGRADED"
        ? "#f59e0b"
        : "#ef4444"
    );

  const trackWidth =
    storeHealthContext?.trackWidth ||
    (
      statusRaw === "EXCELLENT"
        ? "100%"
        : statusRaw === "GOOD"
        ? "75%"
        : statusRaw === "DEGRADED"
        ? "40%"
        : statusRaw === "DOWN"
        ? "10%"
        : "100%"
    );

  const handleNav = (name) => {
    if (name !== "Categories" && name !== "Sub Category" && name !== "Sub Categories" && name !== "Brands" && name !== "Variants") {
      setExpandedItems({});
    }

    const routeMap = {
      Dashboard: "/dashboard",
      Orders: "/orders",
      Returns: "/returns",
      Inventory: "/inventory",
      Products: "/products",
      Categories: "/categories",
      "Sub Category": "/subcategories",
      "Sub Categories": "/subcategories",
      Brands: "/brands",
      Variants: "/variants",
      Customers: "/customers",
      Segments: "/segments",
      Banners: "/banners",
      Coupons: "/coupons",
      Reviews: "/reviews",
      Payments: "/payments",
      Analytics: "/analytics",
      "Admin Users": "/admin-users",
      "Roles & Permissions": "/roles-permissions",
      Settings: "/settings",
      "Customer Queries": "/customer-queries",
      "Legal & FAQs": "/legal-faqs",
      Integrations: "/integrations",
    };

    const targetPath = routeMap[name];

    if (targetPath) {
      if (onNavigate) {
        onNavigate(targetPath);
      } else {
        navigate(targetPath);
      }
    }

    if (mobile && onClose) onClose();
  };

  return (
    <motion.aside
      className={`
        fixed left-0 top-0 bottom-0 z-[70]
        flex h-screen w-64 min-w-64 max-w-64 shrink-0
        flex-col overflow-y-auto
        !bg-[linear-gradient(180deg,#063a87,#004094_55%,#052c66)]
        px-3 py-4
        font-['Manrope',system-ui,-apple-system,sans-serif]
        text-[13px] leading-[1.4] text-white
        shadow-[4px_0_20px_rgba(0,0,0,0.08)]
        box-border
        [scrollbar-width:none]
        [-ms-overflow-style:none]
        [&::-webkit-scrollbar]:hidden
        ${mobile ? "!w-[280px] !min-w-[280px] !max-w-[280px] !z-[100]" : ""}
      `}
      initial={mobile ? { x: -280 } : false}
      animate={{ x: 0 }}
      exit={mobile ? { x: -280 } : undefined}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
    >

      {/* Brand */}
      <div className="mb-3 flex items-center gap-3 border-b border-white/[0.12] px-1 pb-[18px]">

        <div className="
          grid h-[42px] w-[42px] shrink-0 place-items-center
          rounded-[11px] border border-white/[0.65]
          bg-white/10 text-[18px] font-extrabold text-white
        ">
          A
        </div>

        <div>
          <strong className="
            block text-[16px] font-extrabold leading-[1.2]
            tracking-[0.12em] text-white
          ">
            AMIHIVE
          </strong>

          <span className="
            mt-[2px] block text-[9px] font-bold
            tracking-[0.2em] text-white opacity-75
          ">
            ADMIN CONSOLE
          </span>
        </div>

        <button
          className="
            ml-auto grid h-[34px] w-[34px] shrink-0
            place-items-center rounded-lg border-0
            bg-white/10 text-[18px] text-white
            transition-colors duration-200
            hover:bg-white/25
          "
          onClick={onClose}
          title="Close Sidebar"
        >
          <FiX />
        </button>
      </div>

      {/* Navigation */}
      <nav>
        {visibleGroups.map(([label, items]) => (
          <div className="my-2" key={label}>

            <div className="
              block px-[10px] pb-1 text-[10.5px]
              font-extrabold uppercase tracking-[0.08em]
              text-white opacity-65
            ">
              {label}
            </div>

            {items.map(([name, Icon, badge, subItems]) => {
              const hasSubItems = Boolean(subItems && subItems.length > 0);
              const isExpanded = Boolean(expandedItems[name]);
              const isParentActive = name === activePage;
              const isChildActive = hasSubItems && subItems.some(([subName]) => subName === activePage);

              return (
                <div key={name} className="flex flex-col">
                  <button
                    type="button"
                    className={`
                      flex h-[38px] w-full items-center gap-[10px]
                      rounded-lg border-0 px-[10px]
                      text-left text-[13px] font-semibold
                      text-white/90
                      transition-all duration-[180ms]
                      hover:bg-white/[0.12] hover:text-white
                      [&_svg]:shrink-0 [&_svg]:text-[18px]
                      ${isParentActive
                        ? "!bg-[#0b62d6] !font-bold !text-white shadow-[0_4px_10px_rgba(11,98,214,0.35)]"
                        : isChildActive
                        ? "bg-white/[0.08] text-white"
                        : "bg-transparent"
                      }
                    `}
                    onClick={() => {
                      if (hasSubItems) {
                        if (activePage === name) {
                          setExpandedItems((prev) => ({
                            ...prev,
                            [name]: !prev[name]
                          }));
                        } else {
                          setExpandedItems((prev) => ({
                            ...prev,
                            [name]: true
                          }));
                          handleNav(name);
                        }
                      } else {
                        handleNav(name);
                      }
                    }}
                  >
                    <Icon />

                    <span className="text-[13px] font-semibold text-inherit">
                      {name}
                    </span>

                    <div className="ml-auto flex items-center gap-1.5">
                      {badge && (
                        <b className="
                          rounded-full bg-white/20
                          px-2 py-[3px] text-[10px]
                          font-bold text-white
                        ">
                          {badge}
                        </b>
                      )}

                      {hasSubItems && (
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`${isExpanded ? "Collapse" : "Expand"} ${name}`}
                          className={`
                            flex h-6 w-6 items-center justify-center rounded
                            transition-colors duration-200 hover:bg-white/15
                            ${isExpanded ? "text-white" : "text-white/70"}
                          `}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedItems((prev) => ({
                              ...prev,
                              [name]: !prev[name]
                            }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.stopPropagation();
                              setExpandedItems((prev) => ({
                                ...prev,
                                [name]: !prev[name]
                              }));
                            }
                          }}
                        >
                          <FiChevronDown
                            className={`text-[15px] transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      )}
                    </div>
                  </button>

                  {hasSubItems && (
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="relative ml-[20px] pl-[14px] my-1 flex flex-col gap-1">
                            {/* Vertical tree trunk line stopping at center of last item */}
                            <span
                              className="absolute left-0 top-0 bottom-[17px] w-[1.5px] bg-white/25 pointer-events-none rounded-full"
                              aria-hidden="true"
                            />

                            {subItems.map(([subName, SubIcon, subBadge]) => {
                              const isSubActive = activePage === subName;

                              return (
                                <div key={subName} className="relative flex items-center">
                                  {/* Horizontal tree branch line |- */}
                                  <span
                                    className="absolute -left-[14px] top-1/2 -translate-y-1/2 w-[12px] h-[1.5px] bg-white/25 pointer-events-none rounded-full"
                                    aria-hidden="true"
                                  />

                                  <button
                                    type="button"
                                    className={`
                                      flex h-[34px] w-full items-center gap-[9px]
                                      rounded-lg border-0 px-[10px]
                                      text-left text-[12.5px] font-semibold
                                      text-white/85
                                      transition-all duration-[180ms]
                                      hover:bg-white/[0.12] hover:text-white
                                      [&_svg]:shrink-0 [&_svg]:text-[16px]
                                      ${isSubActive
                                        ? "!bg-[#0b62d6] !font-bold !text-white shadow-[0_4px_10px_rgba(11,98,214,0.35)]"
                                        : "bg-transparent"
                                      }
                                    `}
                                    onClick={() => handleNav(subName)}
                                  >
                                    <SubIcon />

                                    <span className="text-[12.5px] font-medium text-inherit">
                                      {subName}
                                    </span>

                                    {subBadge && (
                                      <b className="
                                        ml-auto rounded-full bg-white/20
                                        px-2 py-[2px] text-[9.5px]
                                        font-bold text-white
                                      ">
                                        {subBadge}
                                      </b>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="
        mt-auto grid gap-3 pt-4
      ">

        {/* Store Health */}
        <div className="
          rounded-xl border border-white/[0.16]
          bg-white/[0.08] p-[14px] text-xs
        ">

          <div className="flex justify-between gap-2">

            <strong className="
              block text-xs font-bold text-white
            ">
              Store Health
            </strong>

            <span
              className="text-[10px] font-bold"
              style={{ color: statusColor }}
            >
              ● {statusLabel}
            </span>

          </div>

          <p className="
            mt-1 mb-0 text-[10px]
            text-white opacity-80
          ">
            {isOperational
              ? "All systems operational"
              : "System warning detected"}
          </p>

          {/* Health Progress */}
          <div className="
            mt-2 h-[5px] overflow-hidden
            rounded-full bg-white/[0.16]
          ">
            <span
              className="
                block h-full rounded-full
                transition-all duration-300 ease-in-out
              "
              style={{
                width: trackWidth,
                background: trackColor
              }}
            />
          </div>

          {/* View Store */}
          <button
            onClick={() => window.open("/", "_blank")}
            className="
              mt-3 flex h-9 w-full items-center
              justify-center gap-[7px]
              rounded-lg border border-white/25
              bg-transparent text-[11px]
              font-bold text-white
              transition-colors
              hover:bg-white/10
            "
          >
            View Store
            <FiExternalLink />
          </button>

        </div>

        {/* Support Card */}
        <div className="
          grid grid-cols-[auto_1fr] items-center
          gap-3 rounded-xl border border-white/[0.16]
          bg-white/[0.08] p-[14px] text-xs
        ">

          <FiHeadphones className="text-[20px]" />

          <div>
            <strong className="
              block text-xs font-bold text-white
            ">
              Need help?
            </strong>

            <span className="
              mt-1 block text-[10px]
              text-white opacity-80
            ">
              Contact our support team
            </span>
          </div>

        </div>

      </div>
    </motion.aside>
  );
}
