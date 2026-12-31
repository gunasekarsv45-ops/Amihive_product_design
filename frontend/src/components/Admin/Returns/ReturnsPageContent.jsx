import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { FiDownload, FiCheckCircle, FiPlus, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import ReturnsKpis from "./ReturnsKpis";
import ReturnsFilters from "./ReturnsFilters";
import ReturnsBulkActions from "./ReturnsBulkActions";
import ReturnsTable from "./ReturnsTable";
import ReturnDrawer from "./ReturnDrawer";
import ReturnCreateModal from "./ReturnCreateModal";
import ReturnPolicyModal from "./ReturnPolicyModal";
import ReturnBottomSections from "./ReturnBottomSections";
import ReturnRejectCautionModal from "./ReturnRejectCautionModal";
import ReturnUpdateStatusModal from "./ReturnUpdateStatusModal";
import ReturnsToast from "./ReturnsToast";
import {
  RETURN_TABS,
  calculateTopReturnReasons,
  defaultPolicyData,
} from "./ReturnsShared";
import { useAdminReturns } from "../../../context/AdminReturnsContext";
import { ReturnsContentSkeleton } from "../skeletons/ReturnsAdminSkeleton";

export default function ReturnsPageContent() {
  const {
    returns: data = [],
    policy: livePolicy,
    eligibleOrders = [],
    loading = false,
    updating = false,
    error = null,
    toast: contextToast,
    showToast,
    fetchReturns,
    updateReturnStatus,
    createReturn,
    saveReturnPolicy,
  } = useAdminReturns();

  const navigate = useNavigate();
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("All Reasons");
  const [refundStatus, setRefundStatus] = useState("All");
  const [cat, setCat] = useState("All Categories");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [create, setCreate] = useState(false);
  const [rejectCaution, setRejectCaution] = useState(false);
  const [statusModalItem, setStatusModalItem] = useState(null);
  const [statusModalAction, setStatusModalAction] = useState(null);
  const [localToast, setLocalToast] = useState("");

  const activeToast = localToast || contextToast;

  const triggerToast = (m) => {
    if (showToast) {
      showToast(m);
    } else {
      setLocalToast(m);
      setTimeout(() => setLocalToast(""), 2400);
    }
  };

  const filtered = useMemo(
    () =>
      data.filter((x) => {
        const q = search.trim().toLowerCase();
        return (
          (tab === "All" || x.status === tab) &&
          (!q ||
            [x.id, x.order, x.customer, x.email, x.product, x.reason].some(
              (v) => String(v || "").toLowerCase().includes(q)
            )) &&
          (reason === "All Reasons" || x.reason === reason) &&
          (refundStatus === "All" || x.refundStatus === refundStatus) &&
          (cat === "All Categories" || x.category === cat)
        );
      }),
    [data, tab, search, reason, refundStatus, cat]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        RETURN_TABS.map((t) => [
          t,
          t === "All"
            ? data.length
            : data.filter(
                (x) => String(x.status || "").toLowerCase() === String(t).toLowerCase()
              ).length,
        ])
      ),
    [data]
  );

  const update = (id, patch) => {
    return updateReturnStatus(id, patch)
      .then(() => {
        setDrawer((d) => (d?.id === id ? { ...d, ...patch } : d));
      })
      .catch((err) => {
        console.error("Failed to update status:", err);
        throw err;
      });
  };

  const bulk = (status, comment = "") => {
    if (!selected.length) return;
    const patch = { status, adminComment: comment, note: comment };
    if (status === "Refunded") patch.refundStatus = "Refunded";
    else if (status === "Rejected") patch.refundStatus = "-";

    const promises = selected.map((id) =>
      updateReturnStatus(id, patch)
    );

    Promise.allSettled(promises)
      .then((results) => {
        const successCount = results.filter((r) => r.status === "fulfilled").length;
        triggerToast(`${successCount} return(s) updated to ${status}.`);
      })
      .catch((err) => {
        console.error("Bulk update error:", err);
      })
      .finally(() => {
        setSelected([]);
      });
  };

  const handleToggleSelectOne = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = (checked) => {
    setSelected(checked ? filtered.map((x) => x.id) : []);
  };

  const handleClearSelection = () => {
    if (selected.length > 0) {
      setSelected([]);
    } else {
      triggerToast("No items are currently selected.");
    }
  };

  const handleViewDetails = (item) => {
    setDrawer((curr) => (curr?.id === item.id ? null : item));
  };

  const handleOpenStatusModal = (item, initialAction = null) => {
    setStatusModalAction(initialAction);
    setStatusModalItem(item);
  };

  const handleConfirmStatusModal = (payload) => {
    if (!statusModalItem) return;
    update(statusModalItem.id, payload)
      .then(() => {
        setStatusModalItem(null);
        setStatusModalAction(null);
      })
      .catch((err) => {
        console.error("Status modal submit failed:", err);
      });
  };

  const handleCreateSubmit = (payload) => {
    createReturn(payload)
      .then(() => {
        setCreate(false);
      })
      .catch((err) => {
        console.error("Create return failed:", err);
      })
      .finally(() => {});
  };

  const handleSavePolicySubmit = (p) => {
    saveReturnPolicy(p)
      .then(() => {
        setPolicyModalOpen(false);
      })
      .catch((err) => {
        console.error("Save policy failed:", err);
      })
      .finally(() => {});
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      triggerToast("No returns available to export.");
      return;
    }
    const rows = [
      [
        "Return ID",
        "Order ID",
        "Customer",
        "Product",
        "Reason",
        "Status",
        "Refund",
      ],
      ...filtered.map((x) => [
        x.id,
        x.order,
        x.customer,
        x.product,
        x.reason,
        x.status,
        x.refund,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "returns.csv";
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("Returns exported successfully.");
  };

  const activePolicy = livePolicy || defaultPolicyData;

  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      <div className="p-[24px_28px_36px] max-[640px]:p-[16px_14px_28px] max-[650px]:p-[14px_10px_24px] max-[650px]:max-w-[100vw] max-[650px]:overflow-x-clip">
        <div className="flex justify-between gap-5 items-end mb-[22px] max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-3 max-[640px]:mb-4 max-[650px]:gap-2.5 max-[650px]:mb-3.5">
          <div>
            <h1 className="m-0 text-[30px] tracking-[-0.02em] font-extrabold leading-[1.2] text-[#191b23] max-[640px]:text-[24px] max-[650px]:text-[22px]">Return Orders Management</h1>
            <p className="m-0 mt-1.5 text-[13.5px] text-[#191b23] font-medium max-[640px]:text-[13px] max-[640px]:leading-[1.4] max-[650px]:text-xs max-[650px]:mt-0.5">
              Manage return requests, approvals, pickups, inspections, and
              refunds seamlessly.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap items-center max-[640px]:w-full max-[640px]:gap-2">
            <button
              type="button"
              className="h-[42px] rounded-[10px] px-3.5 inline-flex items-center gap-2 text-[13px] font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-all duration-[0.18s] disabled:opacity-60 disabled:cursor-not-allowed max-[640px]:h-[38px] max-[640px]:px-3 max-[640px]:text-xs max-[650px]:flex-[1_1_auto] max-[650px]:justify-center whitespace-nowrap"
              onClick={fetchReturns}
              disabled={loading || updating}
              title="Refresh returns from server"
            >
              <FiRefreshCw className={loading || updating ? "animate-spin" : ""} /> Refresh
            </button>
            <button
              type="button"
              className="h-[42px] rounded-[10px] px-3.5 inline-flex items-center gap-2 text-[13px] font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-all duration-[0.18s] max-[640px]:h-[38px] max-[640px]:px-3 max-[640px]:text-xs max-[650px]:flex-[1_1_auto] max-[650px]:justify-center whitespace-nowrap"
              onClick={exportCsv}
            >
              <FiDownload /> Export
            </button>
            <button
              type="button"
              className="h-[42px] rounded-[10px] px-3.5 inline-flex items-center gap-2 text-[13px] font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-all duration-[0.18s] max-[640px]:h-[38px] max-[640px]:px-3 max-[640px]:text-xs max-[650px]:flex-[1_1_auto] max-[650px]:justify-center whitespace-nowrap"
              onClick={() =>
                selected.length
                  ? bulk("Approved")
                  : triggerToast("Select one or more returns to approve.")
              }
            >
              <FiCheckCircle /> Approve Return
            </button>
            <button
              type="button"
              className="h-[42px] rounded-[10px] px-3.5 inline-flex items-center gap-2 text-[13px] font-extrabold cursor-pointer border border-[#fee2e2] bg-white text-[#b91c1c] shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:bg-[#fef2f2] hover:border-[#b91c1c] transition-all duration-[0.18s] max-[640px]:h-[38px] max-[640px]:px-3 max-[640px]:text-xs max-[650px]:flex-[1_1_auto] max-[650px]:justify-center whitespace-nowrap"
              onClick={() =>
                selected.length
                  ? setRejectCaution(true)
                  : triggerToast("Select one or more returns to reject.")
              }
            >
              <FiAlertCircle /> Reject Return
            </button>
            <button
              type="button"
              className="h-[42px] rounded-[10px] px-4 inline-flex items-center gap-2 text-[13px] font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e05510] transition-all duration-[0.18s] max-[640px]:h-[38px] max-[640px]:px-3.5 max-[640px]:text-xs max-[650px]:flex-[1_1_auto] max-[650px]:justify-center whitespace-nowrap"
              onClick={() => navigate("/returns/create")}
            >
              <FiPlus /> Create Return
            </button>
          </div>
        </div>

        {/* Error Banner with Retry */}
        {error && (
          <div className="mb-4 p-[12px_16px] bg-[#fee2e2] border border-[#fca5a5] rounded-[10px] flex items-center justify-between text-[12.5px] text-[#991b1b] gap-3">
            <div className="flex items-center gap-2">
              <FiAlertCircle size={16} className="shrink-0" />
              <span>
                <strong>Error connecting to Returns API:</strong> {error}
              </span>
            </div>
            <button
              type="button"
              onClick={fetchReturns}
              className="py-1 px-2.5 bg-white border border-[#fca5a5] rounded-md font-bold text-[#991b1b] cursor-pointer text-xs"
            >
              Retry
            </button>
          </div>
        )}

        <ReturnsKpis returnsList={data} loading={loading} />

        <div className={`grid grid-cols-1 gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out max-[650px]:w-full max-[650px]:max-w-full max-[650px]:min-w-0 max-[650px]:overflow-hidden ${drawer ? "grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]" : ""}`}>
          <section className="bg-white border border-[#c2c6d5] rounded-[10px] shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden max-[650px]:w-full max-[650px]:max-w-full max-[650px]:min-w-0">
            <ReturnsFilters
              tabs={RETURN_TABS}
              activeTab={tab}
              onTabChange={setTab}
              counts={counts}
              search={search}
              onSearchChange={setSearch}
              reason={reason}
              onReasonChange={setReason}
              refundStatus={refundStatus}
              onRefundStatusChange={setRefundStatus}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
              category={cat}
              onCategoryChange={setCat}
              onOpenMoreFilters={() => triggerToast("Additional filters ready.")}
            />

            <ReturnsBulkActions
              filteredCount={filtered.length}
              selectedCount={selected.length}
              allSelected={
                filtered.length > 0 && selected.length === filtered.length
              }
              onToggleSelectAll={handleToggleSelectAll}
              onClearSelection={handleClearSelection}
              onBulkAction={bulk}
              onBulkReject={() => setRejectCaution(true)}
              onToast={triggerToast}
            />

            <div className="mt-3.5 relative">
              {updating && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#e8f0fe] overflow-hidden z-10">
                  <div className="h-full bg-[#0056c3] animate-pulse w-full" />
                </div>
              )}
              <ReturnsTable
                returns={filtered}
                selected={selected}
                activeReturnId={drawer?.id}
                onToggle={handleToggleSelectOne}
                onViewDetails={handleViewDetails}
                onUpdateStatus={(item) => handleOpenStatusModal(item)}
                totalCount={data.length}
                loading={loading || updating}
              />
            </div>
          </section>

          <ReturnDrawer
            drawer={drawer}
            onClose={() => setDrawer(null)}
            onUpdateStatus={(item) => handleOpenStatusModal(item)}
            onToast={triggerToast}
          />
        </div>

        <ReturnBottomSections
          policy={activePolicy}
          loading={loading}
          onOpenPolicyModal={() => setPolicyModalOpen(true)}
          reasons={calculateTopReturnReasons(data)}
        />
      </div>

      <AnimatePresence>
        {create && (
          <ReturnCreateModal
            orders={eligibleOrders}
            onClose={() => setCreate(false)}
            onCreate={handleCreateSubmit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {policyModalOpen && (
          <ReturnPolicyModal
            policy={activePolicy}
            onClose={() => setPolicyModalOpen(false)}
            onSave={handleSavePolicySubmit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {statusModalItem && (
          <ReturnUpdateStatusModal
            item={statusModalItem}
            initialAction={statusModalAction}
            onClose={() => !updating && setStatusModalItem(null)}
            onConfirm={handleConfirmStatusModal}
            updating={updating}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rejectCaution && (
          <ReturnRejectCautionModal
            selectedCount={selected.length}
            updating={updating}
            onClose={() => !updating && setRejectCaution(false)}
            onConfirm={(reason) => {
              bulk("Rejected", reason);
              setRejectCaution(false);
            }}
          />
        )}
      </AnimatePresence>

      <ReturnsToast toast={activeToast} />
    </div>
  );
}
