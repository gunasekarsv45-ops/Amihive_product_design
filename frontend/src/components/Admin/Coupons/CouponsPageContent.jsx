import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiX, FiRefreshCw, FiAlertTriangle } from "react-icons/fi";
import MasterDatePicker from "../Universal/MasterDatePicker";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";

import CouponsKpis from "./CouponsKpis";
import CouponsFilters from "./CouponsFilters";
import CouponsBulkActions from "./CouponsBulkActions";
import CouponsTable from "./CouponsTable";
import CouponsBottomCards from "./CouponsBottomCards";
import CouponModalForm from "./CouponModalForm";
import CouponDeleteModal from "./CouponDeleteModal";
import DiscountDistributionModal from "./DiscountDistributionModal";
import TopPerformingCouponsModal from "./TopPerformingCouponsModal";
import RecentCouponActivityModal from "./RecentCouponActivityModal";
import CouponsToast from "./CouponsToast";
import { useAdminCoupons } from "../../../context/AdminCouponsContext";

export default function CouponsPageContent() {
  const {
    coupons,
    loading,
    updating,
    error,
    toast,
    showToast,
    refreshData,
    createCoupon,
    updateCoupon,
    setPaused,
    deleteCoupon,
    dynamicKpis,
    dynamicTabs,
    dynamicDistribution,
    dynamicTopPerforming,
    dynamicActivities,
  } = useAdminCoupons();

  const navigate = useNavigate();
  const [tab, setTab] = useState("All Coupons");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [modal, setModal] = useState(null);
  const [deleteCaution, setDeleteCaution] = useState(null);
  const [distributionModalOpen, setDistributionModalOpen] = useState(false);
  const [topPerformingModalOpen, setTopPerformingModalOpen] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);

  // Total redemptions formatted count for cards/modals
  const totalRedemptionsCount = useMemo(() => {
    return coupons.reduce((sum, c) => sum + (Number(c.used) || 0), 0);
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        (coupon.code && coupon.code.toLowerCase().includes(q)) ||
        (coupon.name && coupon.name.toLowerCase().includes(q));
      const tabMatch = tab === "All Coupons" || coupon.status === tab;
      const statusMatch =
        statusFilter === "All" || coupon.status === statusFilter;
      const typeMatch = typeFilter === "All" || coupon.type === typeFilter;
      return searchMatch && tabMatch && statusMatch && typeMatch;
    });
  }, [coupons, search, tab, statusFilter, typeFilter]);

  const toggleSelect = (id) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id]
    );
  };

  const toggleSelectAll = (e) => {
    setSelected(e.target.checked ? filteredCoupons.map((c) => c.id) : []);
  };

  const exportCSV = (selectedOnly = false) => {
    const targetRows =
      selectedOnly && selected.length > 0
        ? filteredCoupons.filter((c) => selected.includes(c.id))
        : filteredCoupons;

    if (targetRows.length === 0) {
      showToast("No coupons to export.");
      return;
    }

    const rows = [
      [
        "Coupon Code",
        "Coupon Name",
        "Type",
        "Discount",
        "Min Order",
        "Used",
        "Limit",
        "Start",
        "End",
        "Status",
        "Audience",
      ],
      ...targetRows.map((c) => [
        c.code,
        c.name,
        c.type,
        c.discount,
        c.minOrder,
        c.used,
        c.limit ?? "Unlimited",
        c.start,
        c.end,
        c.status,
        c.audience,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `coupons_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      selectedOnly && selected.length > 0
        ? `${targetRows.length} selected coupon(s) exported.`
        : "Coupons exported successfully."
    );
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code)
      .then(() => {
        showToast(`${code} copied to clipboard.`);
      })
      .catch(() => {
        showToast(`Coupon code: ${code}`);
      })
      .finally(() => {
        // Complete clipboard copy
      });
  };

  /**
   * Save Coupon Handler (Create or Update)
   * Uses .then(), .catch(), .finally()
   */
  const handleSaveCoupon = (formValues, setErrorCallback) => {
    if (modal?.mode === "edit" && modal?.coupon?.id) {
      updateCoupon(modal.coupon.id, formValues, modal.coupon)
        .then((updated) => {
          if (drawer?.id === updated.id) {
            setDrawer(updated);
          }
        })
        .catch((err) => {
          setErrorCallback?.(err);
        })
        .finally(() => {
          setModal(null);
        });
    } else {
      createCoupon(formValues)
        .then(() => {})
        .catch((err) => {
          setErrorCallback?.(err);
        })
        .finally(() => {
          setModal(null);
        });
    }
  };

  /**
   * Toggle Pause / Resume Handler
   * Uses .then(), .catch(), .finally()
   */
  const handleTogglePause = (coupon) => {
    const isPaused = coupon.status === "Paused";
    setPaused(coupon.id, !isPaused)
      .then((updated) => {
        if (drawer?.id === coupon.id) {
          setDrawer(updated);
        }
      })
      .catch((err) => {
        console.warn("Toggle pause failed:", err);
      })
      .finally(() => {
        // Complete toggle pause
      });
  };

  const handleBulkDelete = () => {
    if (selected.length === 0) return;
    const targetCoupons = coupons.filter((c) => selected.includes(c.id));
    if (targetCoupons.length === 0) return;
    setDeleteCaution({ isBulk: true, items: targetCoupons });
  };

  /**
   * Delete Coupon Handler
   * Uses .then(), .catch(), .finally()
   */
  const confirmDeleteCoupon = () => {
    if (!deleteCaution) return;
    if (deleteCaution.isBulk && Array.isArray(deleteCaution.items)) {
      const promises = deleteCaution.items.map((c) => deleteCoupon(c.id, c.code));
      Promise.allSettled(promises)
        .then(() => {
          setSelected([]);
          if (drawer && deleteCaution.items.some((c) => c.id === drawer.id)) {
            setDrawer(null);
          }
        })
        .finally(() => {
          setDeleteCaution(null);
        });
      return;
    }

    const targetId = deleteCaution.id;
    const targetCode = deleteCaution.code;

    deleteCoupon(targetId, targetCode)
      .then(() => {
        if (drawer?.id === targetId) setDrawer(null);
      })
      .catch((err) => {
        console.warn("Delete coupon failed:", err);
      })
      .finally(() => {
        setDeleteCaution(null);
      });
  };

  return (
    <div className="p-[22px_28px_36px] max-w-full box-border max-md:p-[14px_12px_24px]">
      {/* Page Head */}
      <div className="flex justify-between items-start gap-3.5 mb-[18px] max-md:flex-col max-md:gap-2.5">
        <div>
          <h1 className="text-[28px] max-md:text-[22px] tracking-[-0.02em] font-extrabold m-0 text-[#10172f]">Coupons Management</h1>
          <p className="text-xs m-[5px_0_0] text-[#667085] font-medium">Create, manage and track performance of discount coupons.</p>
        </div>
        <div className="flex items-center gap-2.5 max-md:w-full max-md:flex-wrap">
          <button
            type="button"
            onClick={() => refreshData()}
            disabled={loading}
            className="h-[38px] px-3.5 border border-[#c2c6d5] bg-white rounded-lg text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Refresh Coupons"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} size={14} /> Refresh
          </button>
          <MasterDatePicker value={dateFilter} onChange={setDateFilter} />
          <button
            className="h-[38px] px-4 border-0 rounded-lg bg-[#fd661d] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-all duration-200 shadow-[0_4px_12px_rgba(253,102,29,0.22)] hover:bg-[#e05512] hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(253,102,29,0.32)] max-md:flex-1 max-md:justify-center cursor-pointer"
            type="button"
            onClick={() => navigate("/coupons/add")}
          >
            <FiPlus size={15} /> Create Coupon
          </button>
        </div>
      </div>

      {/* Error Alert Banner */}
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-[#ffe8e9] border border-[#ffd4d6] text-[#e5484d] flex items-center justify-between gap-3 text-xs font-bold">
          <div className="flex items-center gap-2.5">
            <FiAlertTriangle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refreshData()}
            className="px-3 py-1.5 rounded-lg bg-[#e5484d] text-white text-[11px] font-extrabold hover:bg-[#c93b40] transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Master KPI Cards Grid */}
      <CouponsKpis kpis={dynamicKpis} loading={loading} />

      {/* Main Split Table & Side Card Container */}
      <section
        className={`grid grid-cols-1 items-start gap-4 mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          drawer
            ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
            : ""
        }`}
      >
        <div className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden m-0">
          <CouponsFilters
            tabs={dynamicTabs}
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            onFiltersClick={() => showToast("Filters applied.")}
            onExportCsv={() => exportCSV(false)}
          />

          <CouponsBulkActions
            selected={selected}
            totalCount={filteredCoupons.length}
            onToggleSelectAll={toggleSelectAll}
            onClearSelection={() => setSelected([])}
            onExportSelectedCsv={() => exportCSV(true)}
            onBulkDelete={handleBulkDelete}
          />

          <CouponsTable
            loading={loading}
            coupons={coupons}
            filteredCoupons={filteredCoupons}
            selected={selected}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            drawer={drawer}
            onViewDrawer={(coupon) =>
              setDrawer((curr) => (curr?.id === coupon.id ? null : coupon))
            }
            onEdit={(coupon) => navigate(`/coupons/edit/${coupon.id}`, { state: { coupon } })}
            onCopy={copyCode}
            onDelete={(coupon) => setDeleteCaution(coupon)}
            onTogglePause={handleTogglePause}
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
                title="Coupon Details"
                editLabel="Edit Configuration"
                onClose={() => setDrawer(null)}
                onEdit={() => {
                  const target = drawer;
                  setDrawer(null);
                  navigate(`/coupons/edit/${target.id}`, { state: { coupon: target } });
                }}
                onToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Bottom 3 Cards Row below Table */}
      <CouponsBottomCards
        loading={loading}
        distribution={dynamicDistribution}
        topCoupons={dynamicTopPerforming}
        recentActivities={dynamicActivities}
        totalDiscountFormatted={`${totalRedemptionsCount.toLocaleString("en-IN")} Uses`}
        onOpenDistribution={() => setDistributionModalOpen(true)}
        onOpenTopPerforming={() => setTopPerformingModalOpen(true)}
        onOpenActivity={() => setActivityModalOpen(true)}
      />

      {/* Edit / Create Modal */}
      <AnimatePresence>
        {modal && (
          <div
            className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
            onClick={() => !updating && setModal(null)}
          >
            <motion.div
              className="w-[min(580px,100%)] max-h-[90vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
                <h2 className="text-[17px] max-md:text-[15px] font-extrabold text-[#10172f] m-0">
                  {modal.mode === "edit" ? "Edit Coupon" : "Create Coupon"}
                </h2>
                <button
                  className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0 disabled:opacity-50"
                  type="button"
                  disabled={updating}
                  onClick={() => setModal(null)}
                >
                  <FiX size={18} />
                </button>
              </div>

              <CouponModalForm
                modal={modal}
                onSave={handleSaveCoupon}
                onClose={() => setModal(null)}
                updating={updating}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Caution Confirmation Modal */}
      <AnimatePresence>
        {deleteCaution && (
          <CouponDeleteModal
            deleteCaution={deleteCaution}
            onClose={() => !updating && setDeleteCaution(null)}
            onConfirm={confirmDeleteCoupon}
            updating={updating}
          />
        )}
        {distributionModalOpen && (
          <DiscountDistributionModal
            onClose={() => setDistributionModalOpen(false)}
            toast={showToast}
            distribution={dynamicDistribution}
            totalDiscountFormatted={`${totalRedemptionsCount.toLocaleString("en-IN")} Uses`}
          />
        )}
        {topPerformingModalOpen && (
          <TopPerformingCouponsModal
            onClose={() => setTopPerformingModalOpen(false)}
            toast={showToast}
            topList={dynamicTopPerforming}
          />
        )}
        {activityModalOpen && (
          <RecentCouponActivityModal
            onClose={() => setActivityModalOpen(false)}
            toast={showToast}
            activities={dynamicActivities}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <CouponsToast toast={toast} />
    </div>
  );
}
