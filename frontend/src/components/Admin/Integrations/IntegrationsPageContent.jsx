import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IntegrationsPageHeader from "./IntegrationsPageHeader";
import IntegrationsKpis from "./IntegrationsKpis";
import IntegrationsCard from "./IntegrationsTable";
import IntegrationDetails from "./IntegrationDetails";
import BottomAnalytics from "./IntegrationsAnalytics";
import AddIntegrationModal from "./AddIntegrationModal";
import EditIntegrationModal from "./EditIntegrationModal";
import DeleteIntegrationModal from "./DeleteIntegrationModal";
import LogsModal from "./LogsModal";
import IntegrationsToast from "./IntegrationsToast";
import { useAdminIntegrations } from "../../../context/AdminIntegrationsContext";

export default function IntegrationsPageContent() {
  const {
    integrations,
    summary,
    loading,
    summaryLoading,
    selectedId,
    setSelectedId,
    selectedIntegration,
    kpis,
    categories,
    categoryDistribution,
    toast,
    showToast,
    createIntegration,
    updateIntegration,
    deleteIntegration: ctxDeleteIntegration,
  } = useAdminIntegrations();

  const [tab, setTab] = useState("All");
  const [category, setCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [failedOnly, setFailedOnly] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editIntegration, setEditIntegration] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(
    () =>
      integrations.filter((item) => {
        const q = search.trim().toLowerCase();
        const searchOk =
          !q ||
          item.name.toLowerCase().includes(q) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
          (item.category && item.category.toLowerCase().includes(q));
        const tabOk = tab === "All" || item.status === tab;
        const categoryOk = category === "All Categories" || item.category === category;
        const failedOk = !failedOnly || item.status === "Failed";
        return searchOk && tabOk && categoryOk && failedOk;
      }),
    [integrations, search, tab, category, failedOnly]
  );

  const saveIntegration = (updated) => {
    const id = updated.id || updated.rawId;
    const payload = {
      webhookUrl: updated.webhook !== undefined ? updated.webhook : updated.webhookUrl,
      syncFrequency: updated.frequency !== undefined ? updated.frequency : updated.syncFrequency,
      status: updated.status,
    };

    updateIntegration(id, payload)
      .then(() => {
        setEditIntegration(null);
      })
      .catch((err) => {
        console.error("Save integration error:", err);
      })
      .finally(() => {
        // Complete update
      });
  };

  const deleteIntegration = (target) => {
    ctxDeleteIntegration(target)
      .then(() => {
        setDeleteTarget(null);
      })
      .catch((err) => {
        console.error("Delete integration error:", err);
      })
      .finally(() => {
        // Complete delete
      });
  };

  const addIntegration = (formData) => {
    createIntegration(formData)
      .then(() => {
        setAddOpen(false);
      })
      .catch((err) => {
        console.error("Add integration error:", err);
      })
      .finally(() => {
        // Complete creation
      });
  };

  return (
    <>
      <div className="p-[20px_24px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',Inter,ui-sans-serif,system-ui,sans-serif]">
        <IntegrationsPageHeader
          onViewLogs={() => setLogsOpen(true)}
          onAddIntegration={() => setAddOpen(true)}
        />
        <IntegrationsKpis kpis={kpis} loading={loading || summaryLoading} />

        <section
          className={`grid grid-cols-1 gap-4 items-start mb-[18px] transition-[grid-template-columns] duration-250 ${
            selectedIntegration ? "xl:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]" : ""
          }`}
        >
          <IntegrationsCard
            loading={loading}
            integrations={filtered}
            allIntegrations={integrations}
            tab={tab}
            setTab={setTab}
            category={category}
            setCategory={setCategory}
            search={search}
            setSearch={setSearch}
            failedOnly={failedOnly}
            setFailedOnly={setFailedOnly}
            categories={categories}
            selectedId={selectedId}
            tabCounts={summary}
            onSelect={(integration) =>
              setSelectedId((current) => (current === integration.id ? null : integration.id))
            }
            onEdit={(integration) => {
              setSelectedId(null);
              setEditIntegration(integration);
            }}
            onMore={(integration) => setDeleteTarget(integration)}
            onToast={showToast}
          />

          <AnimatePresence>
            {selectedIntegration && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <IntegrationDetails
                  integration={selectedIntegration}
                  onClose={() => setSelectedId(null)}
                  onEdit={setEditIntegration}
                  onTest={null}
                  onToast={showToast}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <BottomAnalytics
          loading={loading}
          syncData={null}
          recentActivities={[]}
          categories={categoryDistribution}
          totalIntegrations={integrations.length}
        />
      </div>

      <AnimatePresence>
        {addOpen && (
          <AddIntegrationModal onClose={() => setAddOpen(false)} onAdd={addIntegration} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editIntegration && (
          <EditIntegrationModal
            integration={editIntegration}
            onClose={() => setEditIntegration(null)}
            onSave={saveIntegration}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteTarget && (
          <DeleteIntegrationModal
            integration={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={deleteIntegration}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {logsOpen && <LogsModal onClose={() => setLogsOpen(false)} />}
      </AnimatePresence>

      <IntegrationsToast toast={toast} />
    </>
  );
}
