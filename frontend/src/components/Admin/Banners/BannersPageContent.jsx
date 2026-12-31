import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiDownload,
  FiEdit2,
  FiRefreshCw,
  FiAlertTriangle,
  FiPlus,
  FiImage,
  FiLayout,
  FiRepeat,
  FiShield,
  FiAward,
  FiCheckCircle,
  FiZap,
  FiTrendingUp,
} from "react-icons/fi";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import { useAdminBanners } from "../../../context/AdminBannersContext";
import { parseNumericId } from "../../../services/Admin/adminBannerService";
import BannersKpis from "./BannersKpis";
import BannersFilters from "./BannersFilters";
import BannersTable from "./BannersTable";
import BannerSummaryGrid from "./BannerSummaryGrid";
import BannersBottomGrid from "./BannersBottomGrid";
import BannerModal from "./BannerModal";
import BannerDeleteModal from "./BannerDeleteModal";
import BannerPerformanceMixModal from "./BannerPerformanceMixModal";
import TopPerformingBannersModal from "./TopPerformingBannersModal";
import PlacementSummaryModal from "./PlacementSummaryModal";
import { BannersContentSkeleton } from "../skeletons/BannersAdminSkeleton";
import ActiveBannerPreviewsModal from "./ActiveBannerPreviewsModal";
import RecentBannerUpdatesModal from "./RecentBannerUpdatesModal";
import OptimizationNotesModal from "./OptimizationNotesModal";
import NoteModal from "./NoteModal";
import BannersToast from "./BannersToast";

function CreateBannerEmptyState({ onCreateBanner, onSelectPlacement }) {
  const placementTemplates = [
    {
      id: "hero",
      name: "Home Sweeping Hero Carousel",
      placement: "Home Carosal",
      badge: "Hero Carousel",
      icon: FiLayout,
      description: "Multi-slide luxury hero carousel featuring high-resolution watch photography, headlines, subtitles, and CTA buttons.",
      features: ["Multi-image carousel", "Custom typography", "Slide order controls"],
    },
    {
      id: "marquee",
      name: "Top Announcement Marquee",
      placement: "Infinite Carousel at Top of Page",
      badge: "Header Marquee",
      icon: FiRepeat,
      description: "Continuous announcement marquee ticker at the very top of customer pages with promotion tickers and dispatch assurances.",
      features: ["Infinite loop speed", "Bullet separators", "Global storefront visibility"],
    },
    {
      id: "promo",
      name: "Mid-Page Promotional Banner",
      placement: "Home Promo",
      badge: "Promo Strip",
      icon: FiZap,
      description: "Eye-catching promotional banner with seasonal campaign badge, live countdown timer, and Atelier dispatch guarantees.",
      features: ["Live countdown timer", "Seasonal drop badge", "Insured dispatch guarantee"],
    },
    {
      id: "logos",
      name: "Brand Partner Logo Carousel",
      placement: "Infinite Logo Carousel",
      badge: "Brand Marquee",
      icon: FiAward,
      description: "Continuous logo ticker displaying authorized luxury Swiss ateliers and independent master watchmakers.",
      features: ["SVG & PNG logos", "Smooth marquee ticker", "Click-through URLs"],
    },
    {
      id: "four-pillars",
      name: "Four Pillars of Material Integrity",
      placement: "Four Pillars of Material Integrity",
      badge: "Horology Benchmarks",
      icon: FiShield,
      description: "Benchmark trust cards highlighting Sapphire Crystal Mohs 9, 316L Surgical Steel, Calibre Chronometers, and Hand Guilloché dials.",
      features: ["Four horology benchmarks", "Artisan certification ledger", "Authenticity guarantees"],
    },
    {
      id: "trust-bar",
      name: "Below Four Pillars (Trust Guarantees)",
      placement: "Below Four Pillars (Trust Bar)",
      badge: "Trust Guarantees",
      icon: FiCheckCircle,
      description: "Storefront trust promises including 48h express delivery, maker serial ledger, 7-day studio returns, and fair guild profit sharing.",
      features: ["Delivery assurances", "Serial ledger certification", "Guild revenue sharing"],
    },
    {
      id: "investment",
      name: "Shop By Investment Range",
      placement: "Shop By Investment Range",
      badge: "Portfolio Tiers",
      icon: FiTrendingUp,
      description: "Interactive horizontal tier selector organizing timepieces into transparent price brackets (Under ₹2,500 up to ₹10,000+) with live product counts.",
      features: ["Dynamic price brackets", "Live inventory counts", "Direct catalog filter links"],
    },
    {
      id: "auth-banners",
      name: "Authentication Screen Banners",
      placement: "Sign In",
      badge: "Auth Art",
      icon: FiLayout,
      description: "Editorial branded artwork displayed across patron sign-in, account registration, and vault password recovery flows.",
      features: ["Editorial visual art", "Atelier security theme", "Seamless auth sync"],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Welcome / Empty State Card */}
      <div className="bg-white border border-[#c2c6d5] rounded-2xl p-8 sm:p-10 shadow-[0_4px_14px_rgba(0,0,0,0.06)] text-center flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-[#f0f4ff] border border-[#d0e2ff] text-[#0056c3] grid place-items-center mb-4 shadow-xs">
          <FiLayout size={32} />
        </div>
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056c3] bg-[#e8f1ff] px-2.5 py-1 rounded-full mb-2">
          Storefront Banners
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#191b23] tracking-[-0.02em] m-0">
          No Banners Available in Database
        </h2>
        <p className="text-sm text-[#5a6272] max-w-xl mt-2 mb-6 leading-relaxed">
          The database currently contains no banner records. Initialize your storefront promotions by creating your first banner. You can choose a quick-start placement template below or create a custom banner.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCreateBanner}
            className="h-[44px] px-6 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-bold border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.3)] hover:bg-[#e25510] cursor-pointer transition-all duration-180"
          >
            <FiPlus size={18} /> Create First Banner
          </button>
        </div>
      </div>

      {/* Placement Starter Templates */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#191b23] m-0">
              Select a Placement to Get Started
            </h3>
            <p className="text-xs text-[#5a6272] mt-0.5">
              Click any placement layout below to launch the banner builder pre-configured for that position.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {placementTemplates.map((template) => {
            const Icon = template.icon;
            return (
              <div
                key={template.id}
                className="bg-white border border-[#c2c6d5] hover:border-[#0056c3] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_20px_rgba(0,86,195,0.12)] transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#f3f3fe] text-[#0056c3] group-hover:bg-[#0056c3] group-hover:text-white transition-colors duration-180 grid place-items-center">
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#667085] bg-[#f2f4f7] px-2 py-0.5 rounded-md">
                      {template.badge}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#191b23] m-0 mb-1 group-hover:text-[#0056c3] transition-colors">
                    {template.name}
                  </h4>
                  <p className="text-xs text-[#5a6272] leading-relaxed m-0 mb-3 min-h-[48px]">
                    {template.description}
                  </p>
                  <div className="space-y-1 mb-4 pt-3 border-t border-[#f0f2f7]">
                    {template.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-[11px] text-[#475467]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0056c3]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlacement(template.placement)}
                  className="w-full h-9 rounded-lg border border-[#c2c6d5] group-hover:border-[#0056c3] bg-white group-hover:bg-[#0056c3] text-[#191b23] group-hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-180 shadow-2xs"
                >
                  <FiPlus size={14} /> Create {template.badge}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function BannersPageContent() {
  const {
    banners,
    loading,
    updating,
    error,
    toast: contextToast,
    showToast,
    refreshData,
    createBanner,
    updateBanner,
    toggleArchiveBanner,
    deleteBanner,
    duplicateBanner,
    dynamicKpis,
    dynamicTabs,
  } = useAdminBanners();

  const navigate = useNavigate();
  const [tab, setTab] = useState("All Banners");
  const [search, setSearch] = useState("");
  const [placement, setPlacement] = useState("All Placements");
  const [status, setStatus] = useState("All Statuses");
  const [device, setDevice] = useState("All Devices");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [rowMenuOpenId, setRowMenuOpenId] = useState(null);

  const [drawer, setDrawer] = useState(null);
  const [modal, setModal] = useState(null);
  const [deleteCaution, setDeleteCaution] = useState(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [mixModalOpen, setMixModalOpen] = useState(false);
  const [topPerformingModalOpen, setTopPerformingModalOpen] = useState(false);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [previewsModalOpen, setPreviewsModalOpen] = useState(false);
  const [updatesModalOpen, setUpdatesModalOpen] = useState(false);
  const [notesModalOpen, setNotesModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return banners.filter((banner) => {
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        (banner.name && banner.name.toLowerCase().includes(q)) ||
        (banner.campaign && banner.campaign.toLowerCase().includes(q)) ||
        (banner.placement && banner.placement.toLowerCase().includes(q));
      const tabOk =
        tab === "All Banners" ||
        (tab === "Active" && banner.status === "Active") ||
        (tab === "Scheduled" && banner.status === "Scheduled") ||
        (tab === "Archived" && banner.status === "Archived");
      const placementOk =
        placement === "All Placements" || banner.placement === placement;
      const statusOk = status === "All Statuses" || banner.status === status;
      const deviceOk =
        device === "All Devices" ||
        banner.device === "All" ||
        banner.device === device;
      return searchOk && tabOk && placementOk && statusOk && deviceOk;
    });
  }, [banners, tab, search, placement, status, device]);

  const exportCSV = () => {
    const rows = [
      ["Banner", "ID", "Placement", "Schedule", "Impressions", "Clicks", "CTR", "Status"],
      ...filtered.map((banner) => [
        banner.name,
        banner.id,
        banner.placement,
        banner.schedule,
        banner.impressions,
        banner.clicks,
        `${banner.ctr}%`,
        banner.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "banners.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Banner report exported successfully.");
  };

  /**
   * Save Banner (Create or Update)
   * Uses .then(), .catch(), .finally()
   */
  const handleSaveBanner = (bannerForm) => {
    const targetId =
      bannerForm.rawId ||
      modal?.banner?.rawId ||
      parseNumericId(bannerForm.id) ||
      parseNumericId(modal?.banner?.id);
    const isEdit = Boolean(modal?.mode === "edit" || (modal?.banner && targetId));

    if (isEdit && targetId) {
      return updateBanner(targetId, bannerForm)
        .then((updated) => {
          setModal(null);
          if (drawer && (drawer.rawId === targetId || drawer.id === updated.id)) {
            setDrawer(updated);
          }
          return updated;
        })
        .catch((err) => {
          console.error("Save banner failed:", err);
          throw err;
        })
        .finally(() => {});
    } else {
      // In create mode: check if a banner with this title or singleton placement already exists
      const formTitle = (bannerForm.title || bannerForm.name || "").trim().toLowerCase();
      const formPlacement = (bannerForm.placement || "").trim().toLowerCase();

      const existing = banners.find((b) => {
        const bTitle = (b.title || b.name || "").trim().toLowerCase();
        const bPlacement = (b.placement || "").trim().toLowerCase();
        if (formTitle && bTitle === formTitle) return true;
        const isSingleton = [
          "infinite carousel at top of page",
          "infinite logo carousel",
          "four pillars of material integrity",
          "below four pillars (trust bar)",
          "shop by category",
          "home carosal",
          "home carousel",
          "home hero",
        ].includes(formPlacement);
        return isSingleton && bPlacement === formPlacement;
      });

      if (existing) {
        showToast(
          `Banner "${existing.name || existing.title}" already exists. Switched to Edit mode.`,
          "Info"
        );
        setModal({ mode: "edit", banner: existing });
        return Promise.resolve(existing);
      }

      return createBanner(bannerForm)
        .then((created) => {
          setModal(null);
          return created;
        })
        .catch((err) => {
          console.error("Create banner failed:", err);
          const errMsg = String(err?.message || "").toLowerCase();
          if (errMsg.includes("already exist") || errMsg.includes("duplicate") || err?.status === 409) {
            const match = banners.find(
              (b) =>
                (formTitle && (b.title || b.name || "").trim().toLowerCase() === formTitle) ||
                (formPlacement && (b.placement || "").trim().toLowerCase() === formPlacement)
            );
            if (match) {
              showToast(`Banner already exists. Switched to Edit mode.`, "Info");
              setModal({ mode: "edit", banner: match });
              return match;
            }
          }
          throw err;
        })
        .finally(() => {});
    }
  };

  /**
   * Archive / Restore Banner
   * Uses .then(), .catch(), .finally()
   */
  const handleArchiveBanner = (bannerId) => {
    toggleArchiveBanner(bannerId)
      .then((updated) => {
        if (drawer && (drawer.id === bannerId || drawer.rawId === bannerId)) {
          setDrawer((curr) => (curr ? { ...curr, status: updated.status } : null));
        }
      })
      .catch((err) => {
        console.error("Archive toggle failed:", err);
      })
      .finally(() => {});
  };

  /**
   * Duplicate Banner
   * Uses .then(), .catch(), .finally()
   */
  const handleDuplicateBanner = (banner) => {
    duplicateBanner(banner)
      .then(() => {})
      .catch((err) => {
        console.error("Duplicate failed:", err);
      })
      .finally(() => {});
  };

  /**
   * Delete Banner with Caution Modal
   * Uses .then(), .catch(), .finally()
   */
  const handleDeleteBanner = (bannerOrId, title) => {
    let target = null;
    if (typeof bannerOrId === "object" && bannerOrId !== null) {
      target = bannerOrId;
    } else {
      const found = banners.find((b) => b.id === bannerOrId || b.rawId === bannerOrId);
      target = found || { id: bannerOrId, title: title || bannerOrId, placement: title };
    }
    setDeleteCaution(target);
  };

  const confirmDeleteBanner = () => {
    if (!deleteCaution) return;
    const targetId = deleteCaution.rawId || deleteCaution.id;
    const targetTitle = deleteCaution.placement || deleteCaution.title || deleteCaution.name;

    deleteBanner(targetId, targetTitle)
      .then(() => {
        if (drawer && (drawer.id === targetId || drawer.rawId === targetId)) {
          setDrawer(null);
        }
      })
      .catch((err) => {
        console.error("Delete failed:", err);
      })
      .finally(() => {
        setDeleteCaution(null);
      });
  };

  const handleResetFilters = () => {
    setTab("All Banners");
    setSearch("");
    setPlacement("All Placements");
    setStatus("All Statuses");
    setDevice("All Devices");
    setDateFilter("Last 7 Days");
    showToast("Filters reset to default view.");
  };

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-md:max-w-[100vw] max-md:overflow-x-clip box-border">
      {/* Header */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-2.5 max-md:mb-4">
        <div>
          <h1 className="m-0 text-[30px] max-md:text-[20px] tracking-[-0.02em] font-extrabold leading-[1.2] text-[#191b23]">
            Banners Management
          </h1>
          <p className="mt-1.5 max-md:mt-1 text-[13.5px] max-md:text-xs text-[#424753] font-medium max-md:leading-normal">
            Create, schedule, track, and optimize promotional banners across your storefront.
          </p>
        </div>
        <div className="flex gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2">
          <button
            type="button"
            disabled={loading || updating}
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-3.5 max-md:px-2 inline-flex items-center justify-center gap-2 text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-60"
            onClick={() => refreshData()}
            title="Refresh Data"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          {banners.length > 0 && (
            <button
              type="button"
              className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
              onClick={exportCSV}
            >
              <FiDownload /> Export
            </button>
          )}
          <button
            type="button"
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            onClick={() => navigate("/banners/add")}
          >
            <FiPlus /> Create Banner
          </button>
          {banners.length > 0 && (
            <button
              type="button"
              className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
              onClick={() => {
                const targetBanner = drawer || filtered[0] || banners[0] || null;
                if (!targetBanner) {
                  showToast("No banner available to edit. Please create a banner first.", "Warning");
                  return;
                }
                navigate(`/banners/edit/${targetBanner.id}`, { state: { banner: targetBanner } });
              }}
            >
              <FiEdit2 /> Edit Banner
            </button>
          )}
        </div>
      </div>

      {/* Global Error Banner if any */}
      {error && (
        <div className="mb-4 p-3.5 rounded-xl border border-[#fee4e2] bg-[#fef3f2] text-[#b42318] text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FiAlertTriangle size={16} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="px-3 py-1 rounded-lg border border-[#fecdca] bg-white text-[#b42318] text-xs font-extrabold cursor-pointer hover:bg-[#fee4e2]"
            onClick={() => refreshData()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton when initial data is loading and no banners cached */}
      {loading && banners.length === 0 && (
        <BannersContentSkeleton />
      )}

      {/* Scenario A: No banners in database and not loading */}
      {!loading && banners.length === 0 && (
        <CreateBannerEmptyState
          onCreateBanner={() => navigate("/banners/add")}
          onSelectPlacement={(presetPlacement) => navigate("/banners/add", { state: { presetPlacement } })}
        />
      )}

      {/* Scenario B: Banners exist in database */}
      {banners.length > 0 && (
        <>
          {/* KPI Cards */}
          <BannersKpis kpis={dynamicKpis} loading={loading} />

          {/* Full Width Banner Table Panel */}
          <section className="mb-4">
            <div
              className={`grid grid-cols-1 gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
                drawer
                  ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
                  : ""
              }`}
            >
              <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden m-0">
                <BannersFilters
                  tabs={dynamicTabs}
                  tab={tab}
                  setTab={setTab}
                  search={search}
                  setSearch={setSearch}
                  placement={placement}
                  setPlacement={setPlacement}
                  status={status}
                  setStatus={setStatus}
                  device={device}
                  setDevice={setDevice}
                  dateFilter={dateFilter}
                  setDateFilter={setDateFilter}
                  onApplyFilters={() => showToast("Filter options applied.")}
                />

                <BannersTable
                  banners={filtered}
                  loading={loading}
                  drawer={drawer}
                  rowMenuOpenId={rowMenuOpenId}
                  setRowMenuOpenId={setRowMenuOpenId}
                  onView={(b) => setDrawer((curr) => (curr?.id === b.id ? null : b))}
                  onEdit={(banner) => navigate(`/banners/edit/${banner.id}`, { state: { banner } })}
                  onArchive={handleArchiveBanner}
                  onDuplicate={handleDuplicateBanner}
                  onDelete={handleDeleteBanner}
                  onResetFilters={handleResetFilters}
                />
              </div>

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
                      title="Banner Details"
                      onClose={() => setDrawer(null)}
                      onEdit={(b) => {
                        const target = b || drawer;
                        setDrawer(null);
                        navigate(`/banners/edit/${target.id}`, { state: { banner: target } });
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Performance & Placement Summary Grid */}
          <BannerSummaryGrid
            banners={banners}
            loading={loading}
            onOpenMixModal={() => setMixModalOpen(true)}
            onOpenTopPerformingModal={() => setTopPerformingModalOpen(true)}
            onOpenPlacementModal={() => setPlacementModalOpen(true)}
          />

          {/* Bottom Cards Grid */}
          <BannersBottomGrid
            banners={banners}
            loading={loading}
            onOpenPreviewsModal={() => setPreviewsModalOpen(true)}
            onOpenUpdatesModal={() => setUpdatesModalOpen(true)}
            onOpenNotesModal={() => setNotesModalOpen(true)}
          />
        </>
      )}

      {/* 1. Banner Performance Mix Modal */}
      <AnimatePresence>
        {mixModalOpen && (
          <BannerPerformanceMixModal
            banners={banners}
            onClose={() => setMixModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* 2. Top Performing Banners Modal */}
      <AnimatePresence>
        {topPerformingModalOpen && (
          <TopPerformingBannersModal
            banners={banners}
            onClose={() => setTopPerformingModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* 3. Placement Summary Modal */}
      <AnimatePresence>
        {placementModalOpen && (
          <PlacementSummaryModal
            banners={banners}
            onClose={() => setPlacementModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* 4. Active Banner Previews Modal */}
      <AnimatePresence>
        {previewsModalOpen && (
          <ActiveBannerPreviewsModal
            banners={banners}
            onClose={() => setPreviewsModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* 5. Recent Banner Updates Modal */}
      <AnimatePresence>
        {updatesModalOpen && (
          <RecentBannerUpdatesModal
            onClose={() => setUpdatesModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* 6. Optimization Notes Modal */}
      <AnimatePresence>
        {notesModalOpen && (
          <OptimizationNotesModal
            onAddNote={() => {
              setNotesModalOpen(false);
              setNoteOpen(true);
            }}
            onClose={() => setNotesModalOpen(false)}
            toast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modal && (
          <BannerModal
            initial={
              modal.mode === "edit"
                ? modal.banner
                : modal.presetPlacement
                ? { placement: modal.presetPlacement }
                : null
            }
            existingBanners={banners}
            onClose={() => setModal(null)}
            onSave={handleSaveBanner}
          />
        )}
      </AnimatePresence>

      {/* Note Modal */}
      <AnimatePresence>
        {noteOpen && (
          <NoteModal
            onClose={() => setNoteOpen(false)}
            onSave={() => {
              setNoteOpen(false);
              showToast("Optimization note saved.");
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Confirmation Modal */}
      <AnimatePresence>
        {deleteCaution && (
          <BannerDeleteModal
            banner={deleteCaution}
            onClose={() => !updating && setDeleteCaution(null)}
            onConfirm={confirmDeleteBanner}
            updating={updating}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <BannersToast toast={contextToast} />
    </div>
  );
}
