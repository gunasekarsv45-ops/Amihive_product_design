import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  FiUsers,
  FiCheckCircle,
  FiRefreshCw,
  FiCreditCard,
  FiDollarSign,
  FiAlertCircle,
} from "react-icons/fi";
import adminPaymentService, {
  dtoToPayment,
  calculatePaymentMethods,
  calculateGateways,
  parseNumericId,
} from "../services/Admin/adminPaymentService";

const AdminPaymentsContext = createContext(null);

export function AdminPaymentsProvider({ children }) {
  const [payments, setPayments] = useState([]);
  const [backendKpis, setBackendKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, title = "Payments Updated") => {
    setToast({ title, message });
    clearTimeout(window.__paymentCtxToast);
    window.__paymentCtxToast = setTimeout(() => setToast(null), 3000);
  }, []);

  /**
   * 1. LOAD INITIAL DATA (Payments List + KPIs)
   * Endpoints:
   *   GET /api/admin/payments
   *   GET /api/admin/payments/kpis
   * Uses .then(), .catch(), .finally()
   */
  const loadPayments = useCallback((params = {}) => {
    setLoading(true);
    setError(null);

    const paymentsPromise = adminPaymentService.getPayments(params);
    const kpisPromise = adminPaymentService.getPaymentKpis();

    Promise.all([paymentsPromise, kpisPromise])
      .then(([paymentsRes, kpisRes]) => {
        // paymentsRes is unwrapped by services/api.js to res.data.data
        const rawList = Array.isArray(paymentsRes)
          ? paymentsRes
          : paymentsRes?.data && Array.isArray(paymentsRes.data)
          ? paymentsRes.data
          : [];

        const mappedList = rawList.map(dtoToPayment).filter(Boolean);
        setPayments(mappedList);

        const rawKpis = kpisRes?.data || kpisRes;
        if (rawKpis && typeof rawKpis === "object") {
          setBackendKpis(rawKpis);
        }
      })
      .catch((err) => {
        console.error("[AdminPaymentsContext] Error loading payments/kpis:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with an administrator account.");
        } else {
          setError(err?.message || "Failed to load payments from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  /**
   * 2. ISSUE REFUND (Single Payment)
   * Endpoint 5: POST /api/admin/payments/{id}/refund
   * Uses .then(), .catch(), .finally()
   */
  const refundPayment = useCallback(
    (payment, reason = "Customer requested cancellation") => {
      if (!payment) return Promise.reject(new Error("No payment specified"));
      const numericId = parseNumericId(payment.rawId || payment.id);

      setUpdating(true);
      return adminPaymentService
        .refundPayment(numericId, {
          refundAmount: Number(payment.amount || 0),
          refundReason: reason,
        })
        .then((updatedRes) => {
          showToast(
            `₹${Number(payment.amount || 0).toLocaleString("en-IN")} refunded for ${payment.id}.`,
            "Refund Successful"
          );
          // Reload fresh list & KPIs from backend
          loadPayments();
          return updatedRes;
        })
        .catch((err) => {
          console.error("[AdminPaymentsContext] Error refunding payment:", err);
          showToast(err?.message || "Failed to process refund", "Refund Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadPayments, showToast]
  );

  /**
   * 3. BULK REFUND
   * Endpoint 5 called for each eligible SUCCESS payment
   * Uses .then(), .catch(), .finally()
   */
  const bulkRefund = useCallback(
    (selectedPayments, reason = "Bulk refund requested by admin") => {
      const eligible = selectedPayments.filter(
        (p) => p.status === "Success" || p.rawStatus === "SUCCESS"
      );

      if (eligible.length === 0) {
        showToast(
          "None of the selected payments are eligible for refund (must be Successful).",
          "Refund Notice"
        );
        return Promise.resolve();
      }

      setUpdating(true);
      return adminPaymentService
        .bulkRefund(eligible, reason)
        .then(() => {
          const totalAmount = eligible.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
          showToast(
            `Refunds issued for ${eligible.length} payments (Total ₹${totalAmount.toLocaleString("en-IN")}).`,
            "Bulk Refund Complete"
          );
          loadPayments();
        })
        .catch((err) => {
          console.error("[AdminPaymentsContext] Error in bulk refund:", err);
          showToast(err?.message || "Failed to process bulk refunds", "Refund Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadPayments, showToast]
  );

  /**
   * 4. RETRY PAYMENT (Single)
   * Endpoint 4: PUT /api/admin/payments/{id}/status with status: PENDING
   * Uses .then(), .catch(), .finally()
   */
  const retryPayment = useCallback(
    (payment) => {
      if (!payment) return Promise.reject(new Error("No payment specified"));
      const numericId = parseNumericId(payment.rawId || payment.id);

      setUpdating(true);
      return adminPaymentService
        .retryPayment(numericId)
        .then((updatedRes) => {
          showToast(`Retry initiated for ${payment.id}.`, "Payment Retried");
          loadPayments();
          return updatedRes;
        })
        .catch((err) => {
          console.error("[AdminPaymentsContext] Error retrying payment:", err);
          showToast(err?.message || "Failed to retry payment", "Retry Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadPayments, showToast]
  );

  /**
   * 5. BULK RETRY
   * Endpoint 4 called for each eligible FAILED payment
   * Uses .then(), .catch(), .finally()
   */
  const bulkRetry = useCallback(
    (selectedPayments) => {
      const eligible = selectedPayments.filter(
        (p) => p.status === "Failed" || p.rawStatus === "FAILED"
      );

      if (eligible.length === 0) {
        showToast(
          "None of the selected payments are eligible for retry (must be Failed).",
          "Retry Notice"
        );
        return Promise.resolve();
      }

      setUpdating(true);
      return adminPaymentService
        .bulkRetry(eligible)
        .then(() => {
          showToast(`Retried ${eligible.length} eligible selected payments.`, "Bulk Retry Complete");
          loadPayments();
        })
        .catch((err) => {
          console.error("[AdminPaymentsContext] Error in bulk retry:", err);
          showToast(err?.message || "Failed to retry selected payments", "Retry Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadPayments, showToast]
  );

  /**
   * 6. UPDATE PAYMENT STATUS
   * Endpoint 4: PUT /api/admin/payments/{id}/status
   * Uses .then(), .catch(), .finally()
   */
  const updatePaymentStatus = useCallback(
    (paymentId, status, failureReason) => {
      const numericId = parseNumericId(paymentId);
      setUpdating(true);
      return adminPaymentService
        .updatePaymentStatus(numericId, {
          status: String(status).toUpperCase(),
          failureReason: failureReason || null,
        })
        .then((updatedRes) => {
          showToast(`Payment #${numericId} updated to ${status}.`, "Status Updated");
          loadPayments();
          return updatedRes;
        })
        .catch((err) => {
          console.error("[AdminPaymentsContext] Error updating payment status:", err);
          showToast(err?.message || "Failed to update payment status", "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [loadPayments, showToast]
  );

  // ==========================================================================
  // COMPUTED METRICS & DERIVATIONS
  // ==========================================================================

  // Dynamic 6 KPI Cards: merges backend KPI response with client fallbacks
  const kpis = useMemo(() => {
    if (backendKpis) {
      const total = backendKpis.totalPayments ?? payments.length;
      const success = backendKpis.successfulPayments ?? payments.filter((p) => p.status === "Success").length;
      const refunds = backendKpis.refundedPayments ?? payments.filter((p) => p.status === "Refunded").length;
      const totalAmount = backendKpis.totalAmount ?? payments.filter((p) => p.status === "Success").reduce((s, p) => s + p.amount, 0);
      const avgVal = backendKpis.averageTransactionValue ?? (success > 0 ? Math.round(totalAmount / success) : 0);
      const failRate = backendKpis.failureRate != null ? `${Number(backendKpis.failureRate).toFixed(1)}%` : "0.0%";

      return [
        ["Total Payments", total.toLocaleString("en-IN"), "+0.0%", "vs last 7 days", "purple", FiUsers],
        ["Successful Payments", success.toLocaleString("en-IN"), "+0.0%", "vs last 7 days", "success", FiCheckCircle],
        ["Refunds", refunds.toLocaleString("en-IN"), "0.0%", "vs last 7 days", "warning", FiRefreshCw],
        ["Total Amount", `₹${Math.round(totalAmount).toLocaleString("en-IN")}`, "+0.0%", "vs last 7 days", "trust", FiCreditCard],
        ["Avg. Transaction Value", `₹${Math.round(avgVal).toLocaleString("en-IN")}`, "+0.0%", "vs last 7 days", "trust", FiDollarSign],
        ["Payment Failure Rate", failRate, "0.0%", "vs last 7 days", "danger", FiAlertCircle],
      ];
    }

    // Client-side fallback from current payments
    const total = payments.length;
    const successful = payments.filter((p) => p.status === "Success");
    const refunds = payments.filter((p) => p.status === "Refunded");
    const failed = payments.filter((p) => p.status === "Failed");

    const totalAmount = successful.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const avgValue = successful.length > 0 ? Math.round(totalAmount / successful.length) : 0;
    const failureRate = total > 0 ? ((failed.length / total) * 100).toFixed(1) : "0.0";

    return [
      ["Total Payments", total.toLocaleString("en-IN"), "+0.0%", "vs last 7 days", "purple", FiUsers],
      ["Successful Payments", successful.length.toLocaleString("en-IN"), "+0.0%", "vs last 7 days", "success", FiCheckCircle],
      ["Refunds", refunds.length.toLocaleString("en-IN"), "0.0%", "vs last 7 days", "warning", FiRefreshCw],
      ["Total Amount", `₹${totalAmount.toLocaleString("en-IN")}`, "+0.0%", "vs last 7 days", "trust", FiCreditCard],
      ["Avg. Transaction Value", `₹${avgValue.toLocaleString("en-IN")}`, "+0.0%", "vs last 7 days", "trust", FiDollarSign],
      ["Payment Failure Rate", `${failureRate}%`, "0.0%", "vs last 7 days", "danger", FiAlertCircle],
    ];
  }, [backendKpis, payments]);

  // Tab counts (All, Successful, Failed, Refunded from KPIs/list; Pending & Chargeback from list)
  const tabsWithCounts = useMemo(() => {
    const total = backendKpis?.totalPayments ?? payments.length;
    const success = backendKpis?.successfulPayments ?? payments.filter((p) => p.status === "Success").length;
    const failed = backendKpis?.failedPayments ?? payments.filter((p) => p.status === "Failed").length;
    const refunded = backendKpis?.refundedPayments ?? payments.filter((p) => p.status === "Refunded").length;
    const pending = payments.filter((p) => p.status === "Pending").length;
    const chargeback = payments.filter((p) => p.status === "Chargeback").length;

    return [
      ["All Payments", total],
      ["Successful", success],
      ["Pending", pending],
      ["Failed", failed],
      ["Refunded", refunded],
      ["Chargeback", chargeback],
    ];
  }, [backendKpis, payments]);

  // Dynamic distribution of payment methods
  const paymentMethods = useMemo(() => calculatePaymentMethods(payments), [payments]);

  // Dynamic distribution of gateways
  const gateways = useMemo(() => calculateGateways(payments), [payments]);

  const value = {
    payments,
    backendKpis,
    loading,
    updating,
    error,
    toast,
    kpis,
    tabsWithCounts,
    paymentMethods,
    gateways,
    loadPayments,
    refundPayment,
    bulkRefund,
    retryPayment,
    bulkRetry,
    updatePaymentStatus,
    showToast,
  };

  return (
    <AdminPaymentsContext.Provider value={value}>
      {children}
    </AdminPaymentsContext.Provider>
  );
}

export function useAdminPayments() {
  const context = useContext(AdminPaymentsContext);
  if (!context) {
    throw new Error("useAdminPayments must be used within an AdminPaymentsProvider");
  }
  return context;
}

export default AdminPaymentsContext;
