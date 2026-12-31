import React, { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiBarChart2,
  FiBox,
  FiCheck,
  FiCompass,
  FiCopy,
  FiCreditCard,
  FiExternalLink,
  FiFileText,
  FiHeadphones,
  FiHome,
  FiImage,
  FiLayers,
  FiPackage,
  FiRotateCcw,
  FiSearch,
  FiServer,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiSliders,
  FiStar,
  FiTag,
  FiTerminal,
  FiUser,
  FiUsers,
} from "react-icons/fi";

import { useAdminLayout } from "../../../components/Admin/Universal/AdminLayoutContext";
import { useAuth } from "../../../context/AuthContext";
import { useStoreHealth } from "../../../context/StoreHealthContext";

const ADMIN_MODULES = [
  { name: "Dashboard", category: "Overview", icon: FiHome, path: "/dashboard", description: "Real-time revenue, orders & store health" },
  { name: "Orders", category: "Sales", icon: FiShoppingBag, path: "/orders", description: "Order fulfillment, invoices & tracking" },
  { name: "Returns", category: "Sales", icon: FiRotateCcw, path: "/returns", description: "Return authorizations & refund processing" },
  { name: "Products", category: "Catalog", icon: FiPackage, path: "/products", description: "Manage product listings, pricing & stock" },
  { name: "Categories", category: "Catalog", icon: FiLayers, path: "/categories", description: "Taxonomy, subcategories & merchandising" },
  { name: "Brands", category: "Catalog", icon: FiTag, path: "/brands", description: "Brand registries & manufacturer profiles" },
  { name: "Variants", category: "Catalog", icon: FiSliders, path: "/variants", description: "Product sizes, colors & SKU matrix" },
  { name: "Inventory", category: "Catalog", icon: FiBox, path: "/inventory", description: "Stock levels, replenishment & low-stock alerts" },
  { name: "Customers", category: "Audiences", icon: FiUsers, path: "/customers", description: "Customer accounts, history & activity" },
  { name: "Segments", category: "Audiences", icon: FiUser, path: "/segments", description: "Audience targeting & dynamic shopper groups" },
  { name: "Banners", category: "Marketing", icon: FiImage, path: "/banners", description: "Hero sliders, campaign banners & displays" },
  { name: "Coupons", category: "Marketing", icon: FiTag, path: "/coupons", description: "Promotional discount codes & campaign rules" },
  { name: "Reviews", category: "Marketing", icon: FiStar, path: "/reviews", description: "Customer ratings, moderation & testimonials" },
  { name: "Payments", category: "Finance", icon: FiCreditCard, path: "/payments", description: "Transactions, payout settlements & gateways" },
  { name: "Analytics", category: "Finance", icon: FiBarChart2, path: "/analytics", description: "Store intelligence, acquisition & sales graphs" },
  { name: "Admin Users", category: "User Management", icon: FiUsers, path: "/admin-users", description: "Staff accounts, security & credentials" },
  { name: "Roles & Permissions", category: "User Management", icon: FiShield, path: "/roles-permissions", description: "Access control matrices & role policies" },
  { name: "Customer Queries", category: "Support", icon: FiHeadphones, path: "/customer-queries", description: "Customer support tickets & inquiries" },
  { name: "Legal & FAQs", category: "Support", icon: FiFileText, path: "/legal-faqs", description: "Store policies, terms & FAQ management" },
  { name: "Settings", category: "Store Settings", icon: FiSettings, path: "/settings", description: "Store profiles, currencies & notification rules" },
  { name: "Integrations", category: "Store Settings", icon: FiPackage, path: "/integrations", description: "Third-party APIs, webhooks & connected apps" },
];

const QUICK_HUBS = [
  {
    title: "Orders Hub",
    description: "Fulfillment, active shipments & customer returns",
    icon: FiShoppingBag,
    path: "/orders",
    color: "from-blue-600/10 to-indigo-600/10 text-[#0056c3] border-blue-100",
  },
  {
    title: "Inventory & Stock",
    description: "Real-time stock quantities & replenishment alerts",
    icon: FiBox,
    path: "/inventory",
    color: "from-emerald-600/10 to-teal-600/10 text-emerald-700 border-emerald-100",
  },
  {
    title: "Analytics & Reports",
    description: "Financial summaries, traffic metrics & performance",
    icon: FiBarChart2,
    path: "/analytics",
    color: "from-purple-600/10 to-violet-600/10 text-purple-700 border-purple-100",
  },
  {
    title: "Store Settings",
    description: "Global configurations, integrations & permissions",
    icon: FiSettings,
    path: "/settings",
    color: "from-amber-600/10 to-orange-600/10 text-amber-700 border-amber-100",
  },
];

export default function AdminNotFound404() {
  const navigate = useNavigate();
  const location = useLocation();
  const isInsideLayout = useAdminLayout();
  const { currentUser, role } = useAuth();

  let storeHealthContext = null;
  try {
    storeHealthContext = useStoreHealth();
  } catch {
    storeHealthContext = null;
  }

  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleCopyPath = () => {
    try {
      navigator.clipboard.writeText(location.pathname + location.search);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ADMIN_MODULES.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.path.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const attemptedPath = location.pathname || "/admin/unknown";

  const content = (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Breadcrumb Header (when inside layout) */}
      {isInsideLayout && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[#64748b] mb-6">
          <span
            onClick={() => navigate("/dashboard")}
            className="hover:text-[#0056c3] cursor-pointer transition-colors"
          >
            Admin Console
          </span>
          <span>/</span>
          <span className="text-[#0f172a] font-bold">Error 404 (Not Found)</span>
        </div>
      )}

      {/* Main 404 Card Container */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl border border-[#e2e8f0] shadow-[0_4px_24px_rgba(15,23,42,0.06)] overflow-hidden"
      >
        {/* Top Decorative Console Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0056c3] via-[#4f46e5] to-[#7c3aed]" />

        <div className="p-6 sm:p-10 lg:p-12">
          {/* Status & Diagnostic Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
              <span>HTTP 404 &bull; Admin Resource Not Found</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-[#64748b] bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg">
              <FiServer className="text-slate-500" />
              <span>Console Session:</span>
              <span className="font-semibold text-slate-800">
                {role ? `Role: ${role}` : "Active Admin Portal"}
              </span>
            </div>
          </div>

          {/* Hero Section: Big 404 + Headline */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pb-8 border-b border-[#f1f5f9]">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0f172a] tracking-tight mb-3">
                Admin Module Not Found
              </h1>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-5">
                The requested administrative endpoint, report, or configuration page does not exist in
                the Amihive Admin Console. It may have been relocated, renamed, or you might not have
                the required privilege levels to access this resource.
              </p>

              {/* Attempted Path Monospace Box with Copy */}
              <div className="flex items-center gap-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#334155] max-w-xl">
                <FiTerminal className="text-[#0056c3] shrink-0 text-base" />
                <span className="text-[#64748b] select-none font-mono text-xs">Route:</span>
                <span className="font-mono font-semibold text-[#0f172a] truncate flex-1" title={attemptedPath}>
                  {attemptedPath}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPath}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#cbd5e1] hover:bg-slate-50 text-xs font-semibold text-[#1e293b] transition-all cursor-pointer shadow-xs shrink-0"
                  title="Copy attempted URL"
                >
                  {copied ? (
                    <>
                      <FiCheck className="text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <FiCopy className="text-slate-500" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Stylized Visual 404 Badge */}
            <div className="shrink-0 flex flex-col items-center justify-center p-6 sm:p-8 bg-gradient-to-br from-[#f8fafc] to-[#edf2f7] border border-[#e2e8f0] rounded-2xl w-full lg:w-64 text-center">
              <span className="text-6xl sm:text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#0056c3] to-[#4338ca] select-none leading-none">
                404
              </span>
              <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0056c3] bg-blue-50/80 px-2.5 py-1 rounded-md border border-blue-200/60">
                <FiCompass className="animate-spin" style={{ animationDuration: "12s" }} />
                <span>UNMAPPED ENDPOINT</span>
              </div>
            </div>
          </div>

          {/* Primary Action Button Controls */}
          <div className="flex flex-wrap items-center gap-3 py-6 border-b border-[#f1f5f9]">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0056c3] hover:bg-[#004299] text-white text-sm font-bold shadow-sm transition-all duration-150 cursor-pointer"
            >
              <FiHome className="text-base" />
              <span>Back to Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-[#cbd5e1] text-[#1e293b] text-sm font-semibold transition-all duration-150 cursor-pointer"
            >
              <FiArrowLeft className="text-base" />
              <span>Previous Page</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/home")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-slate-100 text-[#475569] hover:text-[#0f172a] text-sm font-semibold transition-all duration-150 cursor-pointer ml-auto"
            >
              <span>View Storefront</span>
              <FiExternalLink className="text-sm" />
            </button>
          </div>

          {/* Live Admin Module Search / Quick Navigator */}
          <div className="pt-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
                  <FiSearch className="text-[#0056c3]" />
                  <span>Admin Module Quick Finder</span>
                </h3>
                <p className="text-xs text-[#64748b]">
                  Can't find what you're looking for? Search across all available administrative modules.
                </p>
              </div>

              {/* Real-time Search Input */}
              <div className="relative w-full sm:w-72">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter admin modules..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-[#f8fafc] border border-[#cbd5e1] rounded-lg text-[#0f172a] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0056c3]/30 focus:border-[#0056c3] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Filtered Search Results */}
            <AnimatePresence>
              {searchQuery && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  {filteredModules.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      {filteredModules.map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.name}
                            onClick={() => navigate(item.path)}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-[#e2e8f0] hover:border-[#0056c3] hover:shadow-sm cursor-pointer transition-all duration-150 group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0056c3] group-hover:bg-[#0056c3] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                              <Icon className="text-base" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <strong className="text-xs font-bold text-[#0f172a] group-hover:text-[#0056c3] transition-colors truncate">
                                  {item.name}
                                </strong>
                                <span className="text-[10px] uppercase font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded ml-1 shrink-0">
                                  {item.category}
                                </span>
                              </div>
                              <span className="block text-[11px] text-slate-500 truncate">
                                {item.path}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                      No admin module matching &ldquo;{searchQuery}&rdquo;. Try checking the spelling or browse key hubs below.
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Default Quick Hubs Matrix (shown when not searching) */}
            {!searchQuery && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {QUICK_HUBS.map((hub) => {
                  const HubIcon = hub.icon;
                  return (
                    <div
                      key={hub.title}
                      onClick={() => navigate(hub.path)}
                      className="group p-4 rounded-xl bg-gradient-to-b from-white to-[#f8fafc] border border-[#e2e8f0] hover:border-[#0056c3]/40 hover:shadow-md cursor-pointer transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${hub.color} border flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                          <HubIcon className="text-lg" />
                        </div>
                        <h4 className="text-sm font-bold text-[#0f172a] group-hover:text-[#0056c3] transition-colors mb-1">
                          {hub.title}
                        </h4>
                        <p className="text-xs text-[#64748b] leading-relaxed">
                          {hub.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#0056c3]">
                        <span>Open module</span>
                        <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Footer Bar */}
        <div className="bg-[#f8fafc] px-6 sm:px-10 py-4 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>Store Operations: Operational</span>
            <span className="text-slate-300">&bull;</span>
            <span>Amihive Core Enterprise v1.0</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/customer-queries")}
              className="text-[#0056c3] hover:underline font-semibold cursor-pointer"
            >
              Support Queries
            </button>
            <span className="text-slate-300">&bull;</span>
            <button
              type="button"
              onClick={() => navigate("/legal-faqs")}
              className="text-[#0056c3] hover:underline font-semibold cursor-pointer"
            >
              Admin Documentation
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );

  // If rendered inside the persistent AdminLayout, return just the content
  if (isInsideLayout) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#FAF8FF] font-['Manrope',system-ui,-apple-system,sans-serif]">
        {content}
      </div>
    );
  }

  // Standalone Full-Page Shell (e.g. direct external hit to /admin/404 or unauthenticated admin route)
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FAF8FF] font-['Manrope',system-ui,-apple-system,sans-serif] text-[#191b23]">
      {/* Standalone Brand Navigation Header */}
      <header className="h-16 w-full bg-[#004094] border-b border-white/10 px-6 flex items-center justify-between text-white shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-[38px] w-[38px] place-items-center rounded-lg border border-white/40 bg-white/10 text-base font-extrabold text-white">
            A
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-wider leading-none">AMIHIVE</span>
            <span className="block text-[9px] font-bold tracking-widest text-white/70 uppercase">Admin Console</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              Go to Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
            >
              Admin Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate("/home")}
            className="px-3 py-1.5 rounded-lg bg-white text-[#004094] hover:bg-white/90 text-xs font-bold transition-colors cursor-pointer"
          >
            Storefront
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center">
        {content}
      </main>

      {/* Standalone Minimal Footer */}
      <footer className="py-4 text-center text-xs text-[#94a3b8] border-t border-[#e2e8f0] bg-white">
        &copy; {new Date().getFullYear()} Amihive E-Commerce Enterprise. All administrative privileges protected.
      </footer>
    </div>
  );
}
