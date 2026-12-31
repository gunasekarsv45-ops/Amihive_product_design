import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import MasterDatePicker from "../Universal/MasterDatePicker";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import { computeSegmentKpis } from "./SegmentsShared";
import SegmentsKpis from "./SegmentsKpis";
import SegmentsFilters from "./SegmentsFilters";
import SegmentsBulkActions from "./SegmentsBulkActions";
import SegmentsTable from "./SegmentsTable";
import SegmentsBottomCards from "./SegmentsBottomCards";
import SegmentFormModal from "./SegmentFormModal";
import SegmentDeleteModal from "./SegmentDeleteModal";
import SegmentOverviewModal from "./SegmentOverviewModal";
import TopPerformingSegmentsModal from "./TopPerformingSegmentsModal";
import RecentSegmentActivityModal from "./RecentSegmentActivityModal";
import SegmentsToast from "./SegmentsToast";
import SegmentsAdminSkeleton, { SegmentsContentSkeleton } from "../skeletons/SegmentsAdminSkeleton";
import { useAdminSegments } from "../../../context/AdminSegmentsContext";

export default function SegmentsPageContent() {
  const {
    segments,
    kpis,
    activities,
    topPerforming,
    overview,
    loading,
    updating,
    error,
    toast,
    showToast,
    dynamicDonutDistribution,
    refreshData,
    createSegment,
    updateSegment,
    deleteSegment,
    fetchOverviewModal,
    fetchTopPerformingModal,
    fetchActivitiesModal,
  } = useAdminSegments();

  const [tab, setTab] = useState("All Segments");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [modal, setModal] = useState(null);
  const [overviewModalOpen, setOverviewModalOpen] = useState(false);
  const [topPerformingModalOpen, setTopPerformingModalOpen] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [deleteCaution, setDeleteCaution] = useState(null);

  const segmentTabs = useMemo(() => [
    ["All Segments", kpis.totalSegments ?? segments.length],
    ["Active", kpis.activeSegments ?? segments.filter((s) => s.status === "Active").length],
    ["Inactive", segments.filter((s) => s.status === "Inactive").length],
    ["System Segments", segments.filter((s) => s.type === "System").length],
    ["Custom Segments", segments.filter((s) => s.type === "Custom").length],
  ], [segments, kpis]);

  const dynamicKpis = useMemo(() => {
    return computeSegmentKpis(segments, kpis);
  }, [segments, kpis]);

  const filteredSegments = useMemo(() => {
    return segments.filter((segment) => {
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        segment.name?.toLowerCase().includes(q) ||
        segment.description?.toLowerCase().includes(q);
      const tabMatch =
        tab === "All Segments" ||
        (tab === "Active" && segment.status === "Active") ||
        (tab === "Inactive" && segment.status === "Inactive") ||
        (tab === "System Segments" && segment.type === "System") ||
        (tab === "Custom Segments" && segment.type === "Custom");
      const statusMatch = statusFilter === "All" || segment.status === statusFilter;
      const typeMatch = typeFilter === "All" || segment.type === typeFilter;
      return searchMatch && tabMatch && statusMatch && typeMatch;
    });
  }, [segments, search, tab, statusFilter, typeFilter]);

  const toggleSelect = (id) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );
  };

  const exportCSV = () => {
    const rows = [
      ["Segment Name", "Type", "Customers", "Created On", "Last Updated", "Status"],
      ...filteredSegments.map((s) => [
        s.name,
        s.type,
        s.customers,
        `${s.createdOn} ${s.createdTime}`,
        `${s.updatedOn} ${s.updatedTime}`,
        s.status,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "segments.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Segments exported successfully.");
  };

  const saveSegment = (segmentData) => {
    if (modal?.mode === "edit" && (segmentData.apiId || segmentData.id)) {
      const targetId = segmentData.apiId || segmentData.id;
      updateSegment(targetId, segmentData)
        .then(() => {
          if (drawer && (drawer.id === targetId || drawer.apiId === targetId)) {
            setDrawer((prev) => ({ ...prev, ...segmentData }));
          }
        })
        .catch((err) => {
          console.error("[Segments] Error saving update:", err);
        })
        .finally(() => {
          setModal(null);
        });
    } else {
      createSegment(segmentData)
        .then(() => {})
        .catch((err) => {
          console.error("[Segments] Error creating segment:", err);
        })
        .finally(() => {
          setModal(null);
        });
    }
  };

  const promptDeleteSegment = (segment) => {
    setDeleteCaution(segment);
  };

  const confirmDeleteSegment = () => {
    if (!deleteCaution) return;
    const targetId = deleteCaution.apiId || deleteCaution.id;
    deleteSegment(targetId, deleteCaution.name)
      .then(() => {
        setSelected((curr) => curr.filter((x) => x !== deleteCaution.id));
        if (drawer?.id === deleteCaution.id || drawer?.apiId === targetId) setDrawer(null);
      })
      .catch((err) => {
        console.error("[Segments] Error deleting segment:", err);
      })
      .finally(() => {
        setDeleteCaution(null);
      });
  };

  const handleOpenOverview = () => {
    fetchOverviewModal()
      .then(() => {})
      .catch((err) => {
        console.warn("[Segments] Overview modal data error:", err);
      })
      .finally(() => {
        setOverviewModalOpen(true);
      });
  };

  const handleOpenTopPerforming = () => {
    fetchTopPerformingModal()
      .then(() => {})
      .catch((err) => {
        console.warn("[Segments] Top performing data error:", err);
      })
      .finally(() => {
        setTopPerformingModalOpen(true);
      });
  };

  const handleOpenActivity = () => {
    fetchActivitiesModal()
      .then(() => {})
      .catch((err) => {
        console.warn("[Segments] Activity modal data error:", err);
      })
      .finally(() => {
        setActivityModalOpen(true);
      });
  };

  // Error state with retry
  if (error) {
    return (
      <div className="p-8 max-[650px]:p-4 min-h-[60vh] grid place-items-center">
        <div className="bg-white border border-[#fed7d7] rounded-2xl p-6 text-center max-w-md shadow-md">
          <div className="w-12 h-12 rounded-full bg-[#fff5f5] text-[#e53e3e] grid place-items-center mx-auto mb-3">
            <FiAlertTriangle size={24} />
          </div>
          <h2 className="text-lg font-bold text-[#1a202c] mb-1">Failed to Load Segments</h2>
          <p className="text-xs text-[#718096] mb-4 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={refreshData}
            className="h-9 px-4 rounded-lg bg-[#0056c3] hover:bg-[#00449d] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FiRefreshCw /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-[22px_28px_36px] max-[650px]:p-[14px_10px_24px] max-[650px]:max-w-[100vw] max-[650px]:overflow-x-clip box-border">
      {/* Page Head */}
      <div className="flex justify-between items-start gap-3.5 mb-[18px] max-[650px]:flex-col max-[650px]:items-start max-[650px]:gap-2.5 max-[650px]:mb-3.5">
        <div>
          <h1 className="text-[28px] max-[650px]:text-[22px] tracking-[-0.02em] font-extrabold m-0 text-[#10172f]">
            Segments Management
          </h1>
          <p className="text-xs mt-[5px] max-[650px]:mt-0.5 text-[#667085] font-medium">
            Create and manage customer segments to run targeted campaigns and offers.
          </p>
        </div>
        <div className="flex items-center gap-2.5 max-[650px]:grid max-[650px]:grid-cols-2 max-[650px]:gap-2 max-[650px]:w-full">
          <MasterDatePicker value={dateFilter} onChange={setDateFilter} />
          <button
            type="button"
            disabled={updating}
            className="h-[38px] px-4 border-0 rounded-lg bg-[#fd661d] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all duration-200 shadow-[0_4px_12px_rgba(253,102,29,0.22)] hover:bg-[#e05512] hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(253,102,29,0.32)] cursor-pointer max-[650px]:col-span-full max-[650px]:w-full max-[650px]:h-[38px] max-[650px]:text-[13px] max-[650px]:mt-0.5"
            onClick={() => setModal({ mode: "create" })}
          >
            <FiPlus size={15} /> Create Segment
          </button>
        </div>
      </div>

      <SegmentsKpis kpis={dynamicKpis} loading={loading} />

      {/* Main Split Table & Side Card Container */}
      <section
        className={`grid grid-cols-1 gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
          drawer
            ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
            : ""
        }`}
      >
        <div className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden w-full max-w-full min-w-0 m-0">
          <SegmentsFilters
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            tabs={segmentTabs}
            onApplyFilters={() => showToast("Filters applied.")}
            onExport={exportCSV}
          />

          <SegmentsBulkActions
            selected={selected}
            totalCount={filteredSegments.length}
            onSelectAll={(all) =>
              setSelected(all ? filteredSegments.map((s) => s.id) : [])
            }
            onClearSelection={() => setSelected([])}
            onExportSelected={exportCSV}
          />

          <SegmentsTable
            segments={filteredSegments}
            loading={loading}
            totalSegmentsCount={segments.length}
            selected={selected}
            activeSegmentId={drawer?.id}
            onToggleSelect={toggleSelect}
            onSelectAll={(all) =>
              setSelected(all ? filteredSegments.map((s) => s.id) : [])
            }
            onView={(segment) =>
              setDrawer((curr) => (curr?.id === segment.id ? null : segment))
            }
            onEdit={(segment) => setModal({ mode: "edit", segment })}
            onDelete={promptDeleteSegment}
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
                title="Segment Details"
                editLabel="Edit Configuration"
                onClose={() => setDrawer(null)}
                onEdit={drawer.apiId ? () => {
                  const currentSegment = drawer;
                  setDrawer(null);
                  setModal({ mode: "edit", segment: currentSegment });
                } : null}
                onToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Bottom 3 Cards Row below Table */}
      <SegmentsBottomCards
        segments={segments}
        loading={loading}
        segmentsDistribution={dynamicDonutDistribution}
        totalCustomers={kpis.totalCustomers}
        performingList={topPerforming}
        activityList={activities}
        onOpenOverviewModal={handleOpenOverview}
        onOpenTopPerformingModal={handleOpenTopPerforming}
        onOpenActivityModal={handleOpenActivity}
      />

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <SegmentFormModal
            modal={modal}
            onClose={() => setModal(null)}
            onSave={saveSegment}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Confirmation Modal */}
      <AnimatePresence>
        {deleteCaution && (
          <SegmentDeleteModal
            segment={deleteCaution}
            onClose={() => setDeleteCaution(null)}
            onConfirm={confirmDeleteSegment}
          />
        )}
      </AnimatePresence>

      {/* Segment Overview Modal */}
      <AnimatePresence>
        {overviewModalOpen && (
          <SegmentOverviewModal
            overview={overview}
            segments={segments}
            onClose={() => setOverviewModalOpen(false)}
            toast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Top Performing Segments Modal */}
      <AnimatePresence>
        {topPerformingModalOpen && (
          <TopPerformingSegmentsModal
            topSegments={topPerforming}
            onClose={() => setTopPerformingModalOpen(false)}
            toast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Recent Segment Activity Modal */}
      <AnimatePresence>
        {activityModalOpen && (
          <RecentSegmentActivityModal
            activityLogs={activities}
            onClose={() => setActivityModalOpen(false)}
            toast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <SegmentsToast message={toast} />
    </div>
  );
}
