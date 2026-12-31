import React, { useEffect, useMemo, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiDownload, FiRefreshCw } from "react-icons/fi";

import PaymentsKpis from "./PaymentsKpis";
import PaymentsFilters from "./PaymentsFilters";
import PaymentsBulkActions from "./PaymentsBulkActions";
import PaymentsTable from "./PaymentsTable";
import PaymentDetails from "./PaymentDetails";
import PaymentsSummaryGrid from "./PaymentsSummaryGrid";
import RefundCautionModal from "./RefundCautionModal";
import BulkRefundCautionModal from "./BulkRefundCautionModal";
import ReconcileModal from "./ReconcileModal";
import PaymentDistributionModal from "./PaymentDistributionModal";
import TopGatewaysModal from "./TopGatewaysModal";
import RecentAuditActivityModal from "./RecentAuditActivityModal";
import PaymentsToast from "./PaymentsToast";

import { recentTransactions } from "./PaymentsShared";
import { useAdminPayments } from "../../../context/AdminPaymentsContext";

function getDateRange(filter) {
  const now = new Date();
  const format = (d) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  if (filter === "Today") {
    const today = format(now);
    return { fromDate: today, toDate: today };
  }
  if (filter === "Yesterday") {
    const yest = new Date(now.getTime() - 86400000);
    const d = format(yest);
    return { fromDate: d, toDate: d };
  }
  if (filter === "Last 7 Days") {
    const past = new Date(now.getTime() - 7 * 86400000);
    return { fromDate: format(past), toDate: format(now) };
  }
  if (filter === "Last 30 Days") {
    const past = new Date(now.getTime() - 30 * 86400000);
    return { fromDate: format(past), toDate: format(now) };
  }
  if (filter === "This Month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { fromDate: format(start), toDate: format(now) };
  }
  return {};
}

export default function PaymentsPageContent() {
  const {
    payments,
    loading,
    updating,
    error,
    toast: contextToast,
    kpis,
    tabsWithCounts,
    paymentMethods: dynamicPaymentMethods,
    gateways: dynamicGateways,
    loadPayments,
    refundPayment,
    bulkRefund,
    retryPayment,
    bulkRetry,
    showToast,
  } = useAdminPayments();

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 1050 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1050);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const [tab, setTab] = useState("All Payments");
  const [status, setStatus] = useState("All Statuses");
  const [method, setMethod] = useState("All Methods");
  const [gateway, setGateway] = useState("All Gateways");
  const [dateFilter, setDateFilter] = useState("All Time");
  const [search, setSearch] = useState("");
  const [rowMenuOpenId, setRowMenuOpenId] = useState(null);

  const [distributionModalOpen, setDistributionModalOpen] = useState(false);
  const [gatewaysModalOpen, setGatewaysModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [reconcileOpen, setReconcileOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);
  const [bulkRefundTarget, setBulkRefundTarget] = useState(null);

  /**
   * Filter payments by status, method, gateway, dates via Endpoint 1
   * Uses .then(), .catch(), .finally() inside loadPayments
   */
  const handleApplyFilters = useCallback(() => {
    const params = {};
    if (status !== "All Statuses") {
      params.status = status.toUpperCase();
    }
    if (method !== "All Methods") {
      params.method = method.toUpperCase();
    }
    if (gateway !== "All Gateways") {
      params.gateway = gateway.toUpperCase();
    }
    const range = getDateRange(dateFilter);
    if (range.fromDate) params.fromDate = range.fromDate;
    if (range.toDate) params.toDate = range.toDate;

    loadPayments(params);
  }, [status, method, gateway, dateFilter, loadPayments]);

  // Client-side search and tab filtering over loaded payments
  const filtered = useMemo(() => {
    return payments.filter((payment) => {
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        payment.id.toLowerCase().includes(q) ||
        payment.orderId.toLowerCase().includes(q) ||
        payment.customer.toLowerCase().includes(q) ||
        payment.gateway.toLowerCase().includes(q) ||
        payment.reference.toLowerCase().includes(q);

      const tabOk =
        tab === "All Payments" ||
        (tab === "Successful" && payment.status === "Success") ||
        (tab === "Pending" && payment.status === "Pending") ||
        (tab === "Failed" && payment.status === "Failed") ||
        (tab === "Refunded" && payment.status === "Refunded") ||
        (tab === "Chargeback" && payment.status === "Chargeback");

      const statusOk = status === "All Statuses" || payment.status === status;
      const methodOk = method === "All Methods" || payment.method === method;
      const gatewayOk = gateway === "All Gateways" || payment.gateway === gateway;
      return searchOk && tabOk && statusOk && methodOk && gatewayOk;
    });
  }, [payments, search, tab, status, method, gateway]);

  const selected = useMemo(
    () => payments.find((p) => p.id === selectedId) || null,
    [payments, selectedId]
  );

  const toggleSelectPayment = (p) => {
    setSelectedId((current) => (current === p.id ? null : p.id));
  };

  const exportCSV = () => {
    const rows = [
      [
        "Payment ID",
        "Order ID",
        "Customer",
        "Email",
        "Method",
        "Gateway",
        "Amount",
        "Status",
        "Reference",
        "Date",
        "Time",
      ],
      ...filtered.map((p) => [
        p.id,
        p.orderId,
        p.customer,
        p.email,
        p.method,
        p.gateway,
        p.amount,
        p.status,
        p.reference,
        p.date,
        p.time,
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
    a.download = "payments.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Payments exported successfully.");
  };

  const promptRefundPayment = (payment) => {
    setRefundTarget(payment);
  };

  /**
   * Issue refund using .then(), .catch(), .finally()
   */
  const confirmRefundPayment = (payment, reason) => {
    refundPayment(payment, reason)
      .then(() => {})
      .catch((err) => {
        console.error("Refund failed:", err);
      })
      .finally(() => {
        setRefundTarget(null);
      });
  };

  const promptBulkRefund = () => {
    if (selectedRowIds.length === 0) {
      showToast("Please select payments first.");
      return;
    }
    const eligible = payments.filter(
      (p) => selectedRowIds.includes(p.id) && p.status === "Success"
    );
    if (eligible.length === 0) {
      showToast(
        "None of the selected payments are eligible for refund (must be Successful)."
      );
      return;
    }
    const totalAmount = eligible.reduce((sum, p) => sum + p.amount, 0);
    setBulkRefundTarget({
      count: eligible.length,
      totalAmount,
      ids: eligible.map((p) => p.id),
    });
  };

  /**
   * Bulk refund using .then(), .catch(), .finally()
   */
  const confirmBulkRefund = () => {
    if (!bulkRefundTarget) return;
    const eligible = payments.filter((p) =>
      bulkRefundTarget.ids.includes(p.id)
    );

    bulkRefund(eligible, "Bulk refund initiated by admin")
      .then(() => {})
      .catch((err) => {
        console.error("Bulk refund failed:", err);
      })
      .finally(() => {
        setSelectedRowIds([]);
        setBulkRefundTarget(null);
      });
  };

  /**
   * Retry single payment using .then(), .catch(), .finally()
   */
  const handleRetryPayment = (payment) => {
    retryPayment(payment)
      .then(() => {})
      .catch((err) => {
        console.error("Retry failed:", err);
      })
      .finally(() => {
        // Complete single payment retry
      });
  };

  /**
   * Bulk retry using .then(), .catch(), .finally()
   */
  const handleBulkRetry = () => {
    if (selectedRowIds.length === 0) {
      showToast("Please select payments first.");
      return;
    }
    const eligible = payments.filter(
      (p) => selectedRowIds.includes(p.id) && p.status === "Failed"
    );
    if (eligible.length === 0) {
      showToast(
        "None of the selected payments are in Failed status (only Failed can be retried).",
        "Retry Notice"
      );
      return;
    }

    bulkRetry(eligible)
      .then(() => {})
      .catch((err) => {
        console.error("Bulk retry failed:", err);
      })
      .finally(() => {
        setSelectedRowIds([]);
      });
  };

  const handleBulkExport = () => {
    if (selectedRowIds.length === 0) {
      showToast("Please select payments first.");
    } else {
      const selectedPayments = payments.filter((p) =>
        selectedRowIds.includes(p.id)
      );
      const rows = [
        [
          "Payment ID",
          "Order ID",
          "Customer",
          "Email",
          "Method",
          "Gateway",
          "Amount",
          "Status",
          "Reference",
          "Date",
          "Time",
        ],
        ...selectedPayments.map((p) => [
          p.id,
          p.orderId,
          p.customer,
          p.email,
          p.method,
          p.gateway,
          p.amount,
          p.status,
          p.reference,
          p.date,
          p.time,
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
      a.download = "selected-payments.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast(`${selectedRowIds.length} selected payments exported.`);
      setSelectedRowIds([]);
    }
  };

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-w-full overflow-x-clip box-border">
      {/* Error banner if network/server issue */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadPayments()}
            className="text-xs font-bold underline cursor-pointer bg-transparent border-0 text-red-700"
          >
            Retry Loading
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:mb-4">
        <div>
          <h1 className="m-0 text-[30px] font-extrabold tracking-[-0.02em] leading-[1.2] text-[#191b23] max-md:text-[22px]">
            Payments Management
          </h1>
          <p className="mt-1.5 mb-0 text-[13.5px] text-[#424753] font-medium max-md:text-xs max-md:leading-[1.4]">
            Track, manage and reconcile all customer payments and gateway transactions.
          </p>
        </div>
        <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
          <button
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-md:w-full"
            type="button"
            onClick={exportCSV}
          >
            <FiDownload /> Export
          </button>
          <button
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={() => setReconcileOpen(true)}
          >
            <FiRefreshCw /> Reconcile
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <PaymentsKpis kpis={kpis} loading={loading} />

      {/* Main Grid: Full-width Table when unselected; Splits to 2 columns when a payment is selected */}
      <section
        className={`grid grid-cols-1 gap-4 items-start mb-4 transition-[grid-template-columns] duration-250 ease-in-out ${
          selected && !isMobile
            ? "min-[1201px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
            : ""
        }`}
      >
        <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden">
          <PaymentsFilters
            tabs={tabsWithCounts}
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            status={status}
            setStatus={setStatus}
            method={method}
            setMethod={setMethod}
            gateway={gateway}
            setGateway={setGateway}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            onApplyFilters={handleApplyFilters}
          />

          <PaymentsBulkActions
            selectedRowIds={selectedRowIds}
            totalCount={filtered.length}
            onToggleSelectAll={(e) =>
              setSelectedRowIds(
                e.target.checked ? filtered.map((p) => p.id) : []
              )
            }
            onClearSelection={() =>
              selectedRowIds.length > 0
                ? setSelectedRowIds([])
                : showToast("No payments selected.")
            }
            onBulkRefund={promptBulkRefund}
            onBulkRetry={handleBulkRetry}
            onBulkExport={handleBulkExport}
          />

          <PaymentsTable
            loading={loading}
            filtered={filtered}
            selectedId={selectedId}
            selectedRowIds={selectedRowIds}
            setSelectedRowIds={setSelectedRowIds}
            onToggleSelectAll={(e) =>
              setSelectedRowIds(
                e.target.checked ? filtered.map((p) => p.id) : []
              )
            }
            onSelectPayment={toggleSelectPayment}
            onRefund={promptRefundPayment}
            onRetry={handleRetryPayment}
            rowMenuOpenId={rowMenuOpenId}
            setRowMenuOpenId={setRowMenuOpenId}
          />
        </div>

        {/* Side Details Card (Desktop) */}
        <AnimatePresence>
          {selected && !isMobile && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <PaymentDetails
                payment={selected}
                onClose={() => setSelectedId(null)}
                onRefund={promptRefundPayment}
                onRetry={handleRetryPayment}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Performance & Summary Grid (Positioned Below Table) */}
      <PaymentsSummaryGrid
        loading={loading}
        paymentMethods={dynamicPaymentMethods}
        gateways={dynamicGateways}
        recentTransactions={recentTransactions}
        onOpenDistributionModal={() => setDistributionModalOpen(true)}
        onOpenGatewaysModal={() => setGatewaysModalOpen(true)}
        onOpenAuditModal={() => setAuditModalOpen(true)}
      />

      {/* 3 Detail Modals */}
      <AnimatePresence>
        {distributionModalOpen && (
          <PaymentDistributionModal
            onClose={() => setDistributionModalOpen(false)}
            paymentMethods={dynamicPaymentMethods}
            toast={(t) =>
              showToast(t.message || "Payment distribution report exported.")
            }
          />
        )}
        {gatewaysModalOpen && (
          <TopGatewaysModal
            onClose={() => setGatewaysModalOpen(false)}
            gateways={dynamicGateways}
            toast={(t) => showToast(t.message || "Gateways report exported.")}
          />
        )}
        {auditModalOpen && (
          <RecentAuditActivityModal
            onClose={() => setAuditModalOpen(false)}
            recentTransactions={recentTransactions}
            toast={(t) => showToast(t.message || "Audit trail exported.")}
          />
        )}
      </AnimatePresence>

      {/* Reconcile Modal */}
      <AnimatePresence>
        {reconcileOpen && (
          <ReconcileModal
            onClose={() => setReconcileOpen(false)}
            totalRecords={payments.length}
            matchedRecords={payments.filter((p) => p.status === "Success").length}
            reviewRecords={payments.filter((p) => p.status !== "Success").length}
            onConfirm={() => {
              setReconcileOpen(false);
              showToast("Reconciliation completed. Store records are in sync with gateway settlements.");
            }}
          />
        )}
      </AnimatePresence>

      {/* Refund Caution Modal */}
      <AnimatePresence>
        {refundTarget && (
          <RefundCautionModal
            payment={refundTarget}
            onClose={() => setRefundTarget(null)}
            onConfirm={confirmRefundPayment}
          />
        )}
      </AnimatePresence>

      {/* Bulk Refund Caution Modal */}
      <AnimatePresence>
        {bulkRefundTarget && (
          <BulkRefundCautionModal
            count={bulkRefundTarget.count}
            totalAmount={bulkRefundTarget.totalAmount}
            onClose={() => setBulkRefundTarget(null)}
            onConfirm={confirmBulkRefund}
          />
        )}
      </AnimatePresence>

      {/* Mobile Payment Details Modal Popup */}
      <AnimatePresence>
        {selected && isMobile && (
          <motion.div
            className="fixed inset-0 grid place-items-center p-4 max-md:p-2.5 max-md:py-3 z-[110] bg-[#10172f]/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              className="w-[min(520px,100%)] max-h-[88vh] overflow-y-auto p-5 max-md:p-3.5 max-md:w-[calc(100vw-20px)] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              initial={{ y: 20, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <PaymentDetails
                payment={selected}
                onClose={() => setSelectedId(null)}
                onRefund={(p) => {
                  setSelectedId(null);
                  promptRefundPayment(p);
                }}
                onRetry={handleRetryPayment}
                isModal
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <PaymentsToast toast={contextToast} />
    </div>
  );
}
