import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminReturnService from "../services/Admin/adminReturnService";

// ============================================================================
// CONTEXT CREATION
// ============================================================================
const AdminReturnsContext = createContext(null);

// ============================================================================
// FORMATTERS & NORMALIZATION
// ============================================================================
export const formatShortDate = (isoStr) => {
  if (!isoStr) return "Recent";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(isoStr);
  }
};

export const formatReturnStatus = (status) => {
  if (!status) return "Requested";
  const s = String(status).trim();
  const lower = s.toLowerCase().replace(/[\s_-]+/g, "");
  if (lower === "requested") return "Requested";
  if (lower === "pendingapproval" || lower === "pending") return "Pending Approval";
  if (lower === "approved") return "Approved";
  if (lower === "pickupscheduled" || lower === "pickup") return "Pickup Scheduled";
  if (lower === "received" || lower === "itemreceived") return "Received";
  if (lower === "refunded") return "Refunded";
  if (lower === "rejected") return "Rejected";
  return s;
};

export const formatRefundStatus = (status) => {
  if (!status) return "Pending";
  const lower = String(status).trim().toLowerCase();
  if (lower === "refunded" || lower === "completed" || lower === "success") return "Refunded";
  if (lower === "pending" || lower === "processing") return "Pending";
  if (lower === "rejected" || lower === "failed" || lower === "-") return "-";
  return status;
};

export const normalizeAdminReturn = (raw) => {
  if (!raw) return null;

  const rawId = raw.id != null ? raw.id : 0;
  const returnId = raw.returnNumber
    ? String(raw.returnNumber).startsWith("#RTN")
      ? raw.returnNumber
      : `#RTN${raw.returnNumber}`
    : raw.id != null
    ? `#RTN${String(raw.id).padStart(4, "0")}`
    : "—";

  const orderId = raw.orderNumber
    ? String(raw.orderNumber).startsWith("#AMH")
      ? raw.orderNumber
      : `#AMH${raw.orderNumber}`
    : raw.orderId != null
    ? `#AMH${raw.orderId}`
    : raw.order || "—";

  const customerName =
    raw.customerName ||
    raw.userName ||
    raw.shippingFullName ||
    raw.customer?.name ||
    raw.customer ||
    "—";

  const customerEmail =
    raw.customerEmail ||
    raw.email ||
    raw.shippingEmail ||
    raw.customer?.email ||
    "—";

  const productName =
    raw.productName ||
    raw.product?.name ||
    raw.item?.name ||
    raw.product ||
    "—";

  const category =
    raw.categoryName ||
    raw.category ||
    raw.product?.category ||
    "General";

  const variant =
    raw.variant ||
    raw.productVariant ||
    raw.sku ||
    "";

  const reason =
    raw.reason ||
    raw.returnReason ||
    raw.issue ||
    "—";

  const requestedDate =
    raw.requestedDate ||
    raw.createdAt ||
    raw.date ||
    raw.orderDate;

  const status = formatReturnStatus(raw.status || raw.returnStatus);
  const refundAmount = Number(
    raw.refundAmount != null ? raw.refundAmount : raw.amount != null ? raw.amount : 0
  );
  const refundStatus = formatRefundStatus(raw.refundStatus);

  return {
    id: returnId,
    rawId: raw.id,
    order: orderId,
    orderId: raw.orderId || rawId,
    customer: customerName,
    email: customerEmail,
    product: productName,
    category,
    variant,
    reason,
    requested: formatShortDate(requestedDate),
    rawRequestedDate: requestedDate,
    status,
    refund: refundAmount,
    refundStatus,
    tracking: raw.trackingNumber || raw.reverseTracking || "",
    comments: raw.adminComment || raw.comments || raw.note || "",
    adminComment: raw.adminComment || raw.comments || raw.note || "",
    isLive: true,
  };
};

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================
export function AdminReturnsProvider({ children }) {
  const [returns, setReturns] = useState([]);
  const [policy, setPolicy] = useState(null);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  // --------------------------------------------------------------------------
  // 1. FETCH ALL RETURNS (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const fetchReturns = useCallback(() => {
    setLoading(true);
    setError(null);

    adminReturnService
      .getAllReturns()
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data?.returns && Array.isArray(data.returns)
          ? data.returns
          : [];
        const normalized = list.map(normalizeAdminReturn).filter(Boolean);
        setReturns(normalized);
      })
      .catch((err) => {
        console.error("Failed to load returns from backend:", err);
        setError(err?.message || "Failed to load returns from server.");
        setReturns([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // --------------------------------------------------------------------------
  // 2. FETCH POLICY & ELIGIBLE ORDERS (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const fetchAuxiliaryData = useCallback(() => {
    // Return Policy
    adminReturnService
      .getReturnPolicy()
      .then((res) => {
        if (res) {
          setPolicy({
            windowDays: String(res.windowDays || res.returnWindowDays || ""),
            windowDesc: res.windowDesc || res.description || "",
            condition: res.condition || res.productCondition || "",
            packaging: res.packaging || res.packagingRequirement || "",
            exceptions: res.exceptions || res.nonReturnableItems || "",
            reversePickup: res.reversePickup || res.pickupSla || "",
          });
        }
      })
      .catch((err) => {
        console.warn("Could not load store return policy:", err);
      })
      .finally(() => {});

    // Eligible Orders for Return Picker
    adminReturnService
      .getOrdersForReturn()
      .then((res) => {
        const orderList = Array.isArray(res)
          ? res
          : res?.orders && Array.isArray(res.orders)
          ? res.orders
          : [];
        setEligibleOrders(orderList);
      })
      .catch((err) => {
        console.warn("Could not load eligible orders for returns:", err);
      })
      .finally(() => {});
  }, []);

  // Initial load
  useEffect(() => {
    fetchReturns();
    fetchAuxiliaryData();
  }, [fetchReturns, fetchAuxiliaryData]);

  // --------------------------------------------------------------------------
  // 3. UPDATE RETURN STATUS (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const updateReturnStatus = useCallback(
    (returnId, patch) => {
      setUpdating(true);

      return adminReturnService
        .updateReturnStatus(returnId, patch)
        .then((updated) => {
          showToast(`Return ${returnId} updated to ${patch.status || "new status"}`);
          // Refetch returns to synchronize state
          return adminReturnService.getAllReturns();
        })
        .then((freshList) => {
          if (freshList) {
            const list = Array.isArray(freshList)
              ? freshList
              : freshList?.returns || [];
            setReturns(list.map(normalizeAdminReturn).filter(Boolean));
          }
        })
        .catch((err) => {
          console.error("Failed to update return status:", err);
          showToast(err?.message || "Failed to update return status");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // --------------------------------------------------------------------------
  // 4. CREATE RETURN (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const createReturn = useCallback(
    (payload) => {
      setUpdating(true);

      return adminReturnService
        .createReturn(payload)
        .then((created) => {
          showToast(`Return ${created?.id || "request"} created successfully`);
          return adminReturnService.getAllReturns();
        })
        .then((freshList) => {
          if (freshList) {
            const list = Array.isArray(freshList)
              ? freshList
              : freshList?.returns || [];
            setReturns(list.map(normalizeAdminReturn).filter(Boolean));
          }
        })
        .catch((err) => {
          console.error("Failed to create return:", err);
          showToast(err?.message || "Failed to submit return request");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // --------------------------------------------------------------------------
  // 5. UPDATE RETURN POLICY (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const saveReturnPolicy = useCallback(
    (newPolicy) => {
      setUpdating(true);

      return adminReturnService
        .updateReturnPolicy(newPolicy)
        .then((saved) => {
          setPolicy(saved || newPolicy);
          showToast("Return policy updated successfully");
        })
        .catch((err) => {
          console.error("Failed to update return policy:", err);
          // Still save in local state if backend update route is read-only
          setPolicy(newPolicy);
          showToast("Return policy saved locally");
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // --------------------------------------------------------------------------
  // 6. PROCESS REFUND (using .then(), .catch(), .finally())
  // --------------------------------------------------------------------------
  const processRefund = useCallback(
    (returnId, refundPayload) => {
      setUpdating(true);

      return adminReturnService
        .processRefund(returnId, refundPayload)
        .then((res) => {
          showToast(`Refund processed for ${returnId}`);
          return adminReturnService.getAllReturns();
        })
        .then((freshList) => {
          if (freshList) {
            const list = Array.isArray(freshList)
              ? freshList
              : freshList?.returns || [];
            setReturns(list.map(normalizeAdminReturn).filter(Boolean));
          }
        })
        .catch((err) => {
          console.error("Failed to process refund:", err);
          showToast(err?.message || "Failed to process refund");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // --------------------------------------------------------------------------
  // 7. CONTEXT VALUE
  // --------------------------------------------------------------------------
  const value = useMemo(
    () => ({
      returns,
      policy,
      eligibleOrders,
      loading,
      updating,
      error,
      toast,
      showToast,
      fetchReturns,
      updateReturnStatus,
      createReturn,
      saveReturnPolicy,
      processRefund,
      refetch: fetchReturns,
    }),
    [
      returns,
      policy,
      eligibleOrders,
      loading,
      updating,
      error,
      toast,
      showToast,
      fetchReturns,
      updateReturnStatus,
      createReturn,
      saveReturnPolicy,
      processRefund,
    ]
  );

  return (
    <AdminReturnsContext.Provider value={value}>
      {children}
    </AdminReturnsContext.Provider>
  );
}

// ============================================================================
// CONTEXT HOOK
// ============================================================================
export const useAdminReturns = () => {
  const context = useContext(AdminReturnsContext);
  if (!context) {
    throw new Error("useAdminReturns must be used within an AdminReturnsProvider");
  }
  return context;
};

export default AdminReturnsContext;
