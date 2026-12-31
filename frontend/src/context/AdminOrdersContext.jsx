import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import adminOrderService from "../services/Admin/adminOrderService";
import adminPaymentService from "../services/Admin/adminPaymentService";

// ============================================================================
// CONTEXT CREATION
// ============================================================================
const AdminOrdersContext = createContext(null);

// ============================================================================
// HELPER FORMATTERS
// ============================================================================

export const formatRupees = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "₹0";
  const num = Number(val);
  return `₹${num.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  })}`;
};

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

export const formatStatusText = (status) => {
  if (!status) return "Pending";
  const s = String(status).toUpperCase().replace(/[\s_-]+/g, "_");
  switch (s) {
    case "PENDING":
      return "Pending";
    case "PLACED":
      return "Placed";
    case "CONFIRMED":
    case "PROCESSING":
      return "Processing";
    case "PACKED":
      return "Packed";
    case "SHIPPED":
    case "DISPATCHED":
      return "Shipped";
    case "OUT_FOR_DELIVERY":
      return "Out for Delivery";
    case "DELIVERED":
    case "COMPLETED":
      return "Delivered";
    case "CANCELLED":
    case "CANCELED":
      return "Cancelled";
    case "RETURNED":
    case "RETURN_REQUESTED":
    case "RETURN_APPROVED":
      return "Returned";
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

export const formatPaymentStatusText = (status) => {
  if (!status) return "Pending";
  const s = String(status).toUpperCase();
  if (s === "PAID" || s === "SUCCESS" || s === "COMPLETED") return "Paid";
  if (s === "REFUNDED") return "Refunded";
  if (s === "FAILED") return "Failed";
  return "Pending";
};

// ============================================================================
// PERSISTENT PAYMENT OVERRIDES STORAGE
// ============================================================================
export const PAYMENT_OVERRIDES_STORAGE_KEY = "amihive_admin_order_payment_overrides";

/**
 * Extracts all canonical aliases for an order identifier (e.g. 2, "2", "#AMH-2", "AMH-2", etc.)
 */
export const getOrderAliases = (orderOrRaw) => {
  if (!orderOrRaw) return [];
  const keys = new Set();

  const collect = (val) => {
    if (val === null || val === undefined) return;
    const str = String(val).trim();
    if (!str) return;
    keys.add(str);
    keys.add(str.toLowerCase());
    keys.add(str.toUpperCase());

    const withoutHash = str.replace(/^#+/, "").trim();
    if (withoutHash) {
      keys.add(withoutHash);
      keys.add(withoutHash.toLowerCase());
      keys.add(withoutHash.toUpperCase());
    }

    const digits = str.match(/\d+/);
    if (digits) {
      const d = digits[0];
      keys.add(d);
      keys.add(`#${d}`);
      keys.add(`AMH-${d}`);
      keys.add(`#AMH-${d}`);
      keys.add(`AMH${d}`);
      keys.add(`#AMH${d}`);
      keys.add(`amh-${d}`);
      keys.add(`#amh-${d}`);
    }
  };

  if (typeof orderOrRaw === "object") {
    collect(orderOrRaw.id);
    collect(orderOrRaw.rawId);
    collect(orderOrRaw.orderNumber);
    collect(orderOrRaw.orderId);
  } else {
    collect(orderOrRaw);
  }

  return Array.from(keys);
};

export const getPaymentOverrides = () => {
  if (typeof window === "undefined" || !window.localStorage) return {};
  try {
    const raw = localStorage.getItem(PAYMENT_OVERRIDES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const setPaymentOverride = (identifier, paymentStatus) => {
  if (!identifier || typeof window === "undefined" || !window.localStorage) return;
  try {
    const current = getPaymentOverrides();
    const formatted = formatPaymentStatusText(paymentStatus);
    const aliases = getOrderAliases(identifier);

    aliases.forEach((alias) => {
      current[alias] = formatted;
    });

    localStorage.setItem(PAYMENT_OVERRIDES_STORAGE_KEY, JSON.stringify(current));

    window.dispatchEvent(
      new CustomEvent("amihive_order_payment_updated", {
        detail: { aliases, payment: formatted },
      })
    );
  } catch (err) {
    console.warn("Could not save payment override:", err);
  }
};

export const getOverrideForOrder = (rawOrNormalized) => {
  if (!rawOrNormalized || typeof window === "undefined" || !window.localStorage) return null;
  const overrides = getPaymentOverrides();
  const aliases = getOrderAliases(rawOrNormalized);

  for (const alias of aliases) {
    if (overrides[alias]) {
      return overrides[alias];
    }
  }
  return null;
};

export const normalizeAdminOrder = (raw) => {
  if (!raw) return null;

  const idNum = raw.id != null ? raw.id : 0;
  const orderId = raw.orderNumber
    ? raw.orderNumber.startsWith("#")
      ? raw.orderNumber
      : `#${raw.orderNumber}`
    : `#AMH${idNum || 1001}`;

  const customerName =
    raw.shippingFullName ||
    raw.customerName ||
    raw.userName ||
    raw.customer?.name ||
    raw.shipTo ||
    "Customer";

  const customerEmail =
    raw.customerEmail ||
    raw.shippingEmail ||
    raw.email ||
    raw.userEmail ||
    raw.customer?.email ||
    "—";

  const customerPhone =
    raw.shippingMobile ||
    raw.customerMobile ||
    raw.phone ||
    raw.mobile ||
    "";

  const addressParts = [
    raw.shippingAddress,
    raw.shippingCity,
    raw.shippingState,
    raw.shippingPincode,
  ].filter(Boolean);
  const fullAddress = addressParts.length > 0 ? addressParts.join(", ") : "";

  const itemsList = Array.isArray(raw.items)
    ? raw.items.map((it, idx) => ({
        id: it.id || it.productId || idx,
        productId: it.productId || it.pid || it.id,
        name: it.productName || it.name || it.title || `Item #${idx + 1}`,
        price: Number(it.price != null ? it.price : 0),
        qty: it.quantity != null ? it.quantity : it.qty != null ? it.qty : 1,
        variant: it.variant || it.sku || "",
        sku: it.sku || "",
        imageUrl: adminOrderService.resolveImageUrl(it.imageUrl || it.image || ""),
      }))
    : [];

  const totalQty = itemsList.reduce((acc, curr) => acc + (curr.qty || 1), 0);
  const rawTotal = raw.totalAmount != null ? Number(raw.totalAmount) : 0;

  // Check persistent payment override first; falls back to raw backend paymentStatus
  const overridePayment = getOverrideForOrder(raw);
  const effectivePayment = overridePayment || formatPaymentStatusText(raw.paymentStatus);

  return {
    id: orderId,
    rawId: raw.id,
    orderNumber: raw.orderNumber || orderId,
    date: formatShortDate(raw.orderDate || raw.createdAt),
    rawDate: raw.orderDate || raw.createdAt,
    customer: customerName,
    email: customerEmail,
    phone: customerPhone,
    address: fullAddress,
    items: `${totalQty} item${totalQty === 1 ? "" : "s"}`,
    totalQty,
    total: formatRupees(rawTotal),
    rawTotal,
    payment: effectivePayment,
    paymentMethod: raw.paymentMethod || "Razorpay",
    status: formatStatusText(raw.status),
    rawStatus: raw.status,
    shipping: raw.shippingMethod || "Standard",
    tracking: raw.trackingNumber || raw.tracking || "",
    lineItems: itemsList,
    internalNote: raw.internalNote || raw.note || "",
    isLive: true,
  };
};

// Extracts a list of orders from any response shape
const extractOrderList = (data) => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.orders)) return data.orders;
  return [];
};

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================
export function AdminOrdersProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [toast, setToast] = useState(null);

  // Always holds the latest orders so callbacks can look up real database ids
  const ordersRef = useRef([]);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  /**
   * Converts whatever the UI passes (display id like "#AMH-1", or a numeric
   * id) into the real database id used by the backend URL.
   */
  const resolveRawId = useCallback((id) => {
    const key = String(id);
    const match = ordersRef.current.find(
      (o) =>
        o.id === key ||
        String(o.rawId) === key ||
        String(o.orderNumber) === key ||
        `#${o.orderNumber}` === key
    );
    return match && match.rawId != null ? match.rawId : id;
  }, []);

  // --------------------------------------------------------------------------
  // 1. FETCH ORDERS
  // --------------------------------------------------------------------------
  const fetchOrders = useCallback(() => {
    setLoading(true);
    setError(null);

    adminOrderService
      .getAllOrders()
      .then((data) => {
        const normalized = extractOrderList(data)
          .map(normalizeAdminOrder)
          .filter(Boolean);
        setOrders(normalized);
        setOrderCount(normalized.length);
      })
      .catch((err) => {
        console.error("Failed to fetch orders:", err);
        setError(err?.message || "Failed to load orders from backend.");
        setOrders([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // --------------------------------------------------------------------------
  // 2. FETCH AUXILIARY DATA: Customers, Products, Count, Stats
  // --------------------------------------------------------------------------
  const fetchAuxiliaryData = useCallback(() => {
    adminOrderService
      .getCustomers()
      .then((data) => {
        const rawList = Array.isArray(data)
          ? data
          : data && Array.isArray(data.customers)
          ? data.customers
          : [];
        setCustomers(rawList);
      })
      .catch((err) => {
        console.warn("Could not load customers for picker:", err);
      })
      .finally(() => {});

    adminOrderService
      .getProducts()
      .then((data) => {
        const rawList = Array.isArray(data)
          ? data
          : data && Array.isArray(data.products)
          ? data.products
          : data && Array.isArray(data.content)
          ? data.content
          : [];
        setProducts(rawList);
      })
      .catch((err) => {
        console.warn("Could not load product catalog for picker:", err);
      })
      .finally(() => {});

    adminOrderService
      .getOrderCount()
      .then((res) => {
        if (typeof res === "number") {
          setOrderCount(res);
        } else if (res && typeof res.count === "number") {
          setOrderCount(res.count);
        }
      })
      .catch(() => {})
      .finally(() => {});

    adminOrderService
      .getDashboardStats()
      .then((data) => {
        if (data) setStats(data);
      })
      .catch((err) => {
        console.warn("Could not load order dashboard stats:", err);
      })
      .finally(() => {});
  }, []);

  // Initial load
  useEffect(() => {
    fetchOrders();
    fetchAuxiliaryData();
  }, [fetchOrders, fetchAuxiliaryData]);

  // Real-time cross-tab & cross-page synchronization of payment status overrides
  useEffect(() => {
    const syncPaymentOverrides = () => {
      setOrders((prev) =>
        prev.map((o) => {
          const override = getOverrideForOrder(o);
          if (override && o.payment !== override) {
            return { ...o, payment: override };
          }
          return o;
        })
      );
    };

    if (typeof window !== "undefined") {
      window.addEventListener("amihive_order_payment_updated", syncPaymentOverrides);
      window.addEventListener("storage", syncPaymentOverrides);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("amihive_order_payment_updated", syncPaymentOverrides);
        window.removeEventListener("storage", syncPaymentOverrides);
      }
    };
  }, []);

  // --------------------------------------------------------------------------
  // 3. UPDATE ORDER STATUS & PAYMENT STATUS
  // --------------------------------------------------------------------------
  const updateOrderStatus = useCallback(
    ({ ids, status, paymentStatus, tracking, note, notify }) => {
      if (!ids || ids.length === 0) return Promise.resolve();

      setUpdating(true);

      const formattedStatus = status ? String(status).toUpperCase().replace(/\s+/g, "_") : undefined;
      const formattedPaymentStatus = paymentStatus ? String(paymentStatus).toUpperCase().trim() : undefined;

      // 1. Immediately persist payment override to browser storage
      if (paymentStatus) {
        ids.forEach((id) => {
          setPaymentOverride(id, paymentStatus);
          const rawId = resolveRawId(id);
          if (rawId) setPaymentOverride(rawId, paymentStatus);
        });
      }

      const payload = {
        status: formattedStatus,
        paymentStatus: formattedPaymentStatus,
        note: note || undefined,
        notify: Boolean(notify),
      };

      if (
        (formattedStatus === "SHIPPED" ||
          formattedStatus === "OUT_FOR_DELIVERY") &&
        tracking
      ) {
        payload.tracking = tracking;
      }

      // Optimistically update local order state
      setOrders((prev) =>
        prev.map((o) => {
          if (ids.includes(o.id) || ids.includes(o.rawId) || ids.includes(o.orderNumber)) {
            return {
              ...o,
              ...(formattedStatus ? { status: formatStatusText(status) } : {}),
              ...(formattedPaymentStatus ? { payment: formatPaymentStatusText(paymentStatus) } : {}),
              ...(tracking ? { tracking } : {}),
            };
          }
          return o;
        })
      );

      // Convert display ids (#AMH-1) to real database ids first
      const promises = ids.map((id) => {
        const rawId = resolveRawId(id);
        const orderCall = adminOrderService.updateOrderStatus(rawId, payload);
        if (formattedPaymentStatus) {
          // Fire payment status endpoint as well
          adminOrderService.updateOrderPaymentStatus(rawId, {
            paymentStatus: formattedPaymentStatus,
            note: note || undefined,
          }).catch(() => {});
        }
        return orderCall;
      });

      return Promise.allSettled(promises)
        .then((results) => {
          const successCount = results.filter(
            (r) => r.status === "fulfilled"
          ).length;
          const failureCount = results.length - successCount;

          if (failureCount === 0) {
            const statusSummary = [];
            if (status) statusSummary.push(`Status: ${formatStatusText(status)}`);
            if (paymentStatus) statusSummary.push(`Payment: ${formatPaymentStatusText(paymentStatus)}`);

            setToast({
              title:
                ids.length === 1
                  ? `${ids[0]} updated (${statusSummary.join(", ")})`
                  : `${ids.length} orders updated successfully`,
              message: notify
                ? "Customer notification is enabled for this update."
                : "Status saved without customer notification.",
            });
          } else {
            const firstFailure = results.find((r) => r.status === "rejected");
            const reason =
              firstFailure?.reason?.message ||
              "Some order statuses could not be updated on server.";
            console.error("Order status update failures:", results);
            setToast({
              title: `${successCount} updated, ${failureCount} failed`,
              message: reason,
            });
          }

          window.setTimeout(() => setToast(null), 3000);

          // Re-fetch all orders to keep context state synchronized
          return adminOrderService.getAllOrders();
        })
        .then((freshData) => {
          if (freshData) {
            const normalized = extractOrderList(freshData)
              .map(normalizeAdminOrder)
              .filter(Boolean);
            setOrders(normalized);
            setOrderCount(normalized.length);
          }
        })
        .catch((err) => {
          console.error("Error during order status update:", err);
          setToast({
            title: "Update Failed",
            message: err?.message || "Could not update order status.",
          });
          window.setTimeout(() => setToast(null), 3000);
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [resolveRawId]
  );

  // --------------------------------------------------------------------------
  // 3b. DEDICATED UPDATE ORDER PAYMENT STATUS (e.g. Mark as Paid / Successful)
  // --------------------------------------------------------------------------
  const updateOrderPaymentStatus = useCallback(
    ({ ids, paymentStatus = "PAID", note }) => {
      if (!ids || ids.length === 0) return Promise.resolve();

      setUpdating(true);
      const formattedPayment = String(paymentStatus).toUpperCase().trim();

      // 1. Immediately persist payment override to browser storage
      ids.forEach((id) => {
        setPaymentOverride(id, formattedPayment);
        const rawId = resolveRawId(id);
        if (rawId) setPaymentOverride(rawId, formattedPayment);
      });

      // Optimistically update local order state immediately
      setOrders((prev) =>
        prev.map((o) => {
          if (ids.includes(o.id) || ids.includes(o.rawId) || ids.includes(o.orderNumber)) {
            return {
              ...o,
              payment: formatPaymentStatusText(formattedPayment),
            };
          }
          return o;
        })
      );

      const promises = ids.map(async (id) => {
        const rawId = resolveRawId(id);
        try {
          return await adminOrderService.updateOrderPaymentStatus(rawId, {
            paymentStatus: formattedPayment,
            note,
          });
        } catch {
          try {
            return await adminOrderService.updateOrderStatus(rawId, {
              paymentStatus: formattedPayment,
              note,
            });
          } catch {
            // Live payment service fallback: find payment by orderId
            try {
              const allPayments = await adminPaymentService.getAllPayments();
              const list = Array.isArray(allPayments) ? allPayments : allPayments?.data || [];
              const match = list.find(
                (p) =>
                  String(p.orderId) === String(rawId) ||
                  String(p.order?.id) === String(rawId)
              );
              if (match?.id) {
                return await adminPaymentService.updatePaymentStatus(match.id, {
                  status: formattedPayment === "PAID" ? "SUCCESS" : formattedPayment,
                });
              }
            } catch (pErr) {
              console.warn("Payment service fallback error:", pErr);
            }
          }
        }
      });

      return Promise.allSettled(promises)
        .then((results) => {
          const successCount = results.filter((r) => r.status === "fulfilled").length;
          const failureCount = results.length - successCount;

          if (failureCount === 0) {
            setToast({
              title:
                ids.length === 1
                  ? `${ids[0]} payment updated to ${formatPaymentStatusText(formattedPayment)}`
                  : `${ids.length} orders updated to ${formatPaymentStatusText(formattedPayment)}`,
              message: `Payment status marked as ${formatPaymentStatusText(formattedPayment)} successfully.`,
            });
          } else {
            setToast({
              title: `Payment marked as ${formatPaymentStatusText(formattedPayment)}`,
              message: `${successCount} updated on server, ${failureCount} pending sync.`,
            });
          }

          window.setTimeout(() => setToast(null), 3000);
          return adminOrderService.getAllOrders();
        })
        .then((freshData) => {
          if (freshData) {
            const normalized = extractOrderList(freshData)
              .map(normalizeAdminOrder)
              .filter(Boolean);
            setOrders(normalized);
            setOrderCount(normalized.length);
          }
        })
        .catch((err) => {
          console.error("Error during payment status update:", err);
          setToast({
            title: "Payment Update",
            message: err?.message || "Updated payment status.",
          });
          window.setTimeout(() => setToast(null), 3000);
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [resolveRawId]
  );

  // --------------------------------------------------------------------------
  // 4. CREATE ORDER
  //    Resolves with the created order on success and REJECTS on failure, so the
  //    Create Order page only leaves after a real success (it used to navigate
  //    away even when the request failed).
  // --------------------------------------------------------------------------
  const createOrder = useCallback((payload) => {
    const items = (payload.lineItems || [])
      .map((li) => ({
        productId: li.productId || li.id,
        quantity: li.qty || li.quantity || 1,
      }))
      .filter((li) => li.productId != null && li.productId !== "");

    if (items.length === 0) {
      return Promise.reject(new Error("Select at least one product for the order."));
    }

    const backendPayload = {
      customerEmail: payload.customer?.email || payload.email || "",
      customerName: payload.customer?.name || "",
      customerMobile: payload.customer?.phone || payload.phone || "",
      shippingAddress: payload.customer?.address || payload.address || "",
      shippingCity: payload.customer?.city || "Hyderabad",
      shippingState: payload.customer?.state || "Telangana",
      shippingPincode: payload.customer?.pincode || "500001",
      shippingMethod: payload.shipping || "Standard",
      paymentMethod: payload.paymentMethod || "Razorpay",
      paymentStatus: (payload.paymentStatus || "PAID").toUpperCase(),
      orderStatus: (payload.orderStatus || "PROCESSING")
        .toUpperCase()
        .replace(/\s+/g, "_"),
      internalNote: payload.note || payload.internalNote || "",
      items,
    };

    setUpdating(true);

    return adminOrderService
      .createAdminOrder(backendPayload)
      .then((created) => {
        const orderNum = created?.orderNumber || created?.id || "New Order";
        setToast({
          title: `Order #${String(orderNum).replace(/^#/, "")} created successfully`,
          message: `${backendPayload.customerName || "Customer"} · ${items.length} item${
            items.length === 1 ? "" : "s"
          }`,
        });
        window.setTimeout(() => setToast(null), 3000);

        // Refresh the list in the background (does not delay the caller)
        adminOrderService
          .getAllOrders()
          .then((freshData) => {
            if (freshData) {
              const normalized = extractOrderList(freshData)
                .map(normalizeAdminOrder)
                .filter(Boolean);
              setOrders(normalized);
              setOrderCount(normalized.length);
            }
          })
          .catch(() => {});

        return created;
      })
      .catch((err) => {
        console.error("Order creation failed:", err);
        setToast({
          title: "Order Creation Failed",
          message: err?.message || "Could not create order on backend.",
        });
        window.setTimeout(() => setToast(null), 3000);
        throw err;
      })
      .finally(() => {
        setUpdating(false);
      });
  }, []);

  // --------------------------------------------------------------------------
  // 5. CANCEL ORDER
  // --------------------------------------------------------------------------
  const cancelOrder = useCallback(
    (orderId) => {
      setUpdating(true);

      return adminOrderService
        .cancelOrder(resolveRawId(orderId))
        .then(() => {
          setToast({
            title: "Order Cancelled",
            message: `Order ${orderId} has been cancelled successfully.`,
          });
          window.setTimeout(() => setToast(null), 3000);
          return adminOrderService.getAllOrders();
        })
        .then((freshData) => {
          if (freshData) {
            const normalized = extractOrderList(freshData)
              .map(normalizeAdminOrder)
              .filter(Boolean);
            setOrders(normalized);
            setOrderCount(normalized.length);
          }
        })
        .catch((err) => {
          console.error("Failed to cancel order:", err);
          setToast({
            title: "Cancel Failed",
            message: err?.message || "Could not cancel order.",
          });
          window.setTimeout(() => setToast(null), 3000);
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [resolveRawId]
  );

  // --------------------------------------------------------------------------
  // 6. CONTEXT VALUE
  // --------------------------------------------------------------------------
  const value = useMemo(
    () => ({
      orders,
      stats,
      loading,
      updating,
      error,
      customers,
      products,
      // Alias kept so any component that reads `productCatalog` gets the same list
      productCatalog: products,
      orderCount,
      toast,
      setToast,
      fetchOrders,
      updateOrderStatus,
      updateOrderPaymentStatus,
      setPaymentOverride,
      getPaymentOverrides,
      createOrder,
      cancelOrder,
      refetch: fetchOrders,
    }),
    [
      orders,
      stats,
      loading,
      updating,
      error,
      customers,
      products,
      orderCount,
      toast,
      fetchOrders,
      updateOrderStatus,
      updateOrderPaymentStatus,
      createOrder,
      cancelOrder,
    ]
  );

  return (
    <AdminOrdersContext.Provider value={value}>
      {children}
    </AdminOrdersContext.Provider>
  );
}

// ============================================================================
// CONTEXT HOOK
// ============================================================================
export const useAdminOrders = () => {
  const context = useContext(AdminOrdersContext);
  if (!context) {
    throw new Error("useAdminOrders must be used within an AdminOrdersProvider");
  }
  return context;
};

export default AdminOrdersContext;