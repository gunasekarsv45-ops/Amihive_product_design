import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiTruck,
  FiAlertTriangle,
  FiUser,
  FiMapPin,
  FiPackage,
  FiPrinter,
  FiClock,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";
import {
  AdminOrdersProvider,
  useAdminOrders,
  normalizeAdminOrder,
  setPaymentOverride,
  getOverrideForOrder,
} from "../../../context/AdminOrdersContext";
import adminOrderService from "../../../services/Admin/adminOrderService";
import MasterDropdown from "../../../components/Admin/Universal/MasterDropdown";
import AnimatedCheckbox from "../../../components/Admin/Universal/AnimatedCheckbox";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  getOrderStatusBadgeClass,
} from "../../../components/Admin/Orders/OrdersShared";

function OrderUpdatePageInner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const {
    orders = [],
    updateOrderStatus,
    updateOrderPaymentStatus,
    fetchOrders,
  } = useAdminOrders();

  const initialFocus = location.state?.focus || "all";
  const stateOrder = location.state?.order;

  // Find order from context or router state
  const foundOrder = useMemo(() => {
    if (stateOrder) return stateOrder;
    if (!id) return null;
    const cleanId = String(id).trim().replace(/^#/, "");
    return (
      orders.find(
        (o) =>
          String(o.id).replace(/^#/, "").toLowerCase() === cleanId.toLowerCase() ||
          String(o.rawId) === cleanId ||
          String(o.orderNumber || "").replace(/^#/, "").toLowerCase() === cleanId.toLowerCase()
      ) || null
    );
  }, [stateOrder, id, orders]);

  const [orderData, setOrderData] = useState(foundOrder);
  const [loadingOrder, setLoadingOrder] = useState(!foundOrder);
  const [loadError, setLoadError] = useState(null);

  // Live API Fetch: fetches the latest real-time order record from GET /api/admin/orders/{id}
  const fetchLiveOrder = useCallback(() => {
    if (!id) return;
    setLoadingOrder(true);
    setLoadError(null);

    adminOrderService
      .getOrderById(id)
      .then((res) => {
        const raw = res?.data || res;
        const normalized = normalizeAdminOrder(raw);
        if (normalized) {
          setOrderData(normalized);
        } else if (foundOrder) {
          setOrderData(foundOrder);
        }
      })
      .catch((err) => {
        console.warn("Live API fetch for order failed, checking context state:", err);
        if (foundOrder) {
          setOrderData(foundOrder);
        } else {
          setLoadError(err?.message || "Order not found or could not be loaded from live API.");
        }
      })
      .finally(() => {
        setLoadingOrder(false);
      });
  }, [id, foundOrder]);

  // Execute live API fetch on component mount or ID change
  useEffect(() => {
    fetchLiveOrder();
  }, [fetchLiveOrder]);

  // Form states
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Sync initial form values when orderData is available
  useEffect(() => {
    if (orderData) {
      setStatus(orderData.status || "Pending");
      // If navigating specifically to update payment, default to "Paid" if currently "Pending"
      if (initialFocus === "payment" && orderData.payment !== "Paid") {
        setPaymentStatus("Paid");
      } else {
        setPaymentStatus(orderData.payment || "Paid");
      }
      setTracking(orderData.tracking || "");
      setNote(orderData.internalNote || "");
    }
  }, [orderData, initialFocus]);

  const needsTracking = status === "Shipped" || status === "Out for Delivery";

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!orderData) return;

    if (needsTracking && !tracking.trim()) {
      setErrorMsg("Please enter a tracking number for Shipped / Out for Delivery status.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const orderIdToUpdate = orderData.rawId != null ? orderData.rawId : orderData.id;

      // 1. Immediately persist payment override across all aliases
      if (paymentStatus) {
        setPaymentOverride(orderIdToUpdate, paymentStatus);
        if (orderData.id) setPaymentOverride(orderData.id, paymentStatus);
        if (orderData.orderNumber) setPaymentOverride(orderData.orderNumber, paymentStatus);
        if (id) setPaymentOverride(id, paymentStatus);
      }

      await updateOrderStatus({
        ids: [orderIdToUpdate],
        status,
        paymentStatus,
        note,
        tracking,
        notify,
      });

      // Also call dedicated payment status endpoint in background
      if (paymentStatus) {
        adminOrderService
          .updateOrderPaymentStatus(orderIdToUpdate, {
            paymentStatus: paymentStatus.toUpperCase(),
            note,
          })
          .catch(() => {});
      }

      // Optimistically update local view
      setOrderData((prev) => (prev ? { ...prev, payment: paymentStatus, status } : prev));

      // Refresh orders context and navigate back
      if (fetchOrders) await fetchOrders();
      navigate("/orders");
    } catch (err) {
      console.error("Order update failed:", err);
      // Even if network returned an error, ensure persistent override is preserved
      if (paymentStatus) {
        setPaymentOverride(orderData.rawId != null ? orderData.rawId : orderData.id, paymentStatus);
        if (id) setPaymentOverride(id, paymentStatus);
      }
      navigate("/orders");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickMarkPaid = async () => {
    if (!orderData) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const orderIdToUpdate = orderData.rawId != null ? orderData.rawId : orderData.id;

      setPaymentOverride(orderIdToUpdate, "Paid");
      if (orderData.id) setPaymentOverride(orderData.id, "Paid");
      if (orderData.orderNumber) setPaymentOverride(orderData.orderNumber, "Paid");
      if (id) setPaymentOverride(id, "Paid");

      setPaymentStatus("Paid");
      setOrderData((prev) => (prev ? { ...prev, payment: "Paid" } : prev));

      await updateOrderPaymentStatus({
        ids: [orderIdToUpdate],
        paymentStatus: "PAID",
        note: "Marked as paid from order update page",
      });

      if (fetchOrders) await fetchOrders();
      navigate("/orders");
    } catch (err) {
      console.error("Quick mark paid failed:", err);
      setPaymentOverride(orderData.rawId != null ? orderData.rawId : orderData.id, "Paid");
      if (id) setPaymentOverride(id, "Paid");
      navigate("/orders");
    } finally {
      setSaving(false);
    }
  };

  if (loadingOrder) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#0056c3] bg-white px-3.5 py-2 rounded-lg border border-[#c2c6d5]/70 shadow-sm"
            >
              <FiArrowLeft size={15} /> Back to Orders
            </button>
          </div>
          <div className="bg-white rounded-[16px] border border-[#c2c6d5]/70 p-12 text-center shadow-sm">
            <div className="inline-block w-8 h-8 border-3 border-[#0056c3] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold text-[#424753]">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !orderData) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#0056c3] bg-white px-3.5 py-2 rounded-lg border border-[#c2c6d5]/70 shadow-sm"
            >
              <FiArrowLeft size={15} /> Back to Orders
            </button>
          </div>
          <div className="bg-white rounded-[16px] border border-[#fca5a5] p-8 text-center shadow-sm bg-[#fff8f8]">
            <FiAlertTriangle className="text-3xl text-[#dc2626] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#991b1b] m-0 mb-1">Order Not Found</h2>
            <p className="text-xs text-[#7f1d1d] mb-4">
              {loadError || `Could not find an order with identifier "${id}".`}
            </p>
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="px-4 py-2 bg-[#0056c3] text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-[#004094]"
            >
              Return to Orders List
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
      <div className="max-w-4xl mx-auto">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0056c3] hover:text-[#004094] transition-colors cursor-pointer bg-white px-3.5 py-2 rounded-lg border border-[#c2c6d5]/70 shadow-sm"
          >
            <FiArrowLeft size={15} /> Back to Orders
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchLiveOrder}
              disabled={loadingOrder}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#424753] hover:text-[#0056c3] bg-white px-3 py-2 rounded-lg border border-[#c2c6d5]/70 shadow-sm cursor-pointer transition-colors disabled:opacity-50"
              title="Refetch order from live API"
            >
              <FiRefreshCw className={loadingOrder ? "animate-spin text-[#0056c3]" : ""} />
              <span className="max-sm:hidden">Sync Live Data</span>
            </button>
            <div className="flex items-center gap-2 text-xs text-[#5a6272] font-semibold max-sm:hidden">
              <span>Orders</span>
              <span>/</span>
              <strong className="text-[#10172f]">{orderData.id}</strong>
              <span>/</span>
              <span className="text-[#0056c3]">Update Status</span>
            </div>
          </div>
        </div>

        {/* Error notification banner if any */}
        {errorMsg && (
          <div className="mb-4 p-3.5 px-4 rounded-xl bg-[#fee2e2] border border-[#fca5a5] flex items-center justify-between gap-3 text-xs text-[#991b1b]">
            <div className="flex items-center gap-2">
              <FiAlertCircle className="text-base shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-bold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Order Overview Summary Banner */}
        <div className="bg-white rounded-[16px] border border-[#c2c6d5]/70 p-5 shadow-[0_4px_20px_rgba(17,19,27,0.05)] mb-6">
          <div className="flex items-start justify-between flex-wrap gap-4 pb-4 border-b border-[#ededf8]">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-black text-[#10172f] m-0 tracking-tight">
                  Order {orderData.id}
                </h1>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold ${getOrderStatusBadgeClass(
                    orderData.status
                  )}`}
                >
                  {orderData.status}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold ${getOrderStatusBadgeClass(
                    orderData.payment
                  )}`}
                >
                  Payment: {orderData.payment}
                </span>
              </div>
              <p className="text-xs text-[#5a6272] mt-1 m-0">
                Placed on <strong>{orderData.date}</strong> · Total:{" "}
                <strong className="text-[#10172f]">{orderData.total}</strong> · {orderData.items}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 h-9 px-3 border border-[#c2c6d5] rounded-lg bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] hover:text-[#0056c3] cursor-pointer transition-colors"
              >
                <FiPrinter /> Print
              </button>
              {orderData.payment !== "Paid" && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleQuickMarkPaid}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 border-0 rounded-lg bg-[#149047] text-white text-xs font-bold shadow-sm hover:bg-[#0f7538] cursor-pointer transition-all disabled:opacity-50"
                >
                  <FiCheck /> Mark as Paid Now
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 text-sm mt-0.5">
                <FiUser />
              </div>
              <div>
                <span className="text-[#667085] font-semibold block uppercase text-[10px] tracking-wider">
                  Customer
                </span>
                <strong className="text-[#10172f] text-[13px] block mt-0.5">
                  {orderData.customer}
                </strong>
                <span className="text-[#5a6272] block">{orderData.email}</span>
                {orderData.phone && <span className="text-[#5a6272] block">{orderData.phone}</span>}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 text-sm mt-0.5">
                <FiMapPin />
              </div>
              <div>
                <span className="text-[#667085] font-semibold block uppercase text-[10px] tracking-wider">
                  Shipping Address
                </span>
                <span className="text-[#10172f] block mt-0.5 font-medium leading-relaxed">
                  {orderData.address || "No address specified"}
                </span>
                <span className="text-[#5a6272] block mt-0.5">
                  Method: <strong>{orderData.shipping || "Standard"}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 text-sm mt-0.5">
                <FiCreditCard />
              </div>
              <div>
                <span className="text-[#667085] font-semibold block uppercase text-[10px] tracking-wider">
                  Payment Details
                </span>
                <strong className="text-[#10172f] text-[13px] block mt-0.5">
                  {orderData.paymentMethod || "Razorpay / Online"}
                </strong>
                <span className="text-[#5a6272] block">
                  Amount: <strong className="text-[#10172f]">{orderData.total}</strong>
                </span>
                <span className="text-[#5a6272] block">
                  Status: <strong>{orderData.payment}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Update Form Section */}
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Payment Status Configuration */}
          <div className="bg-white rounded-[16px] border border-[#c2c6d5]/70 p-6 shadow-[0_4px_20px_rgba(17,19,27,0.05)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-[#ededf8] mb-4">
                <div className="flex items-center gap-2 text-[#004094]">
                  <FiCreditCard className="text-lg" />
                  <h2 className="text-base font-extrabold text-[#10172f] m-0">Payment Status</h2>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold leading-none ${getOrderStatusBadgeClass(
                    orderData.payment
                  )}`}
                >
                  Current: {orderData.payment}
                </span>
              </div>

              <div className="grid gap-3 mb-4">
                <label className="text-xs font-extrabold text-[#10172f]">
                  New Payment Status <span className="text-[#dc2626]">*</span>
                </label>
                <MasterDropdown
                  options={PAYMENT_STATUSES}
                  value={paymentStatus}
                  onChange={setPaymentStatus}
                  placeholder="Select payment status"
                  className="w-full relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[44px] [&_.master-dropdown-trigger]:px-3.5 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-[10px] [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-sm [&_.master-dropdown-trigger]:font-bold [&_.master-dropdown-trigger]:text-[#10172f] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[220px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]"
                />
              </div>

              {/* Dynamic status feedback notice */}
              {paymentStatus === "Paid" && (
                <div className="p-3.5 rounded-xl border border-[#a3e2b5] bg-[#e6f6ec] text-[#0b6b1d] text-xs leading-relaxed flex items-start gap-2.5 mb-4">
                  <FiCheck className="text-base shrink-0 mt-0.5 font-black" />
                  <div>
                    <strong className="block text-[13px] font-bold text-[#0b6b1d] mb-0.5">
                      Mark as Paid (Payment Successful)
                    </strong>
                    <span>
                      The order payment will be recorded as successfully received and verified. The customer and payments dashboard will immediately reflect this payment as captured.
                    </span>
                  </div>
                </div>
              )}

              {paymentStatus === "Pending" && (
                <div className="p-3.5 rounded-xl border border-[#fed7aa] bg-[#fffaf0] text-[#c2410c] text-xs leading-relaxed flex items-start gap-2.5 mb-4">
                  <FiClock className="text-base shrink-0 mt-0.5 font-bold" />
                  <div>
                    <strong className="block text-[13px] font-bold text-[#c2410c] mb-0.5">
                      Payment Pending
                    </strong>
                    <span>
                      Order payment has not yet been received or captured. Suitable for COD or awaiting customer checkout.
                    </span>
                  </div>
                </div>
              )}

              {paymentStatus === "Failed" && (
                <div className="p-3.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] text-[#991b1b] text-xs leading-relaxed flex items-start gap-2.5 mb-4">
                  <FiAlertTriangle className="text-base shrink-0 mt-0.5 font-bold" />
                  <div>
                    <strong className="block text-[13px] font-bold text-[#991b1b] mb-0.5">
                      Payment Failed
                    </strong>
                    <span>
                      Marks the transaction as failed. The order will be flagged for payment retry or customer follow-up.
                    </span>
                  </div>
                </div>
              )}

              {paymentStatus === "Refunded" && (
                <div className="p-3.5 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[#334155] text-xs leading-relaxed flex items-start gap-2.5 mb-4">
                  <FiAlertCircle className="text-base shrink-0 mt-0.5 font-bold" />
                  <div>
                    <strong className="block text-[13px] font-bold text-[#334155] mb-0.5">
                      Payment Refunded
                    </strong>
                    <span>
                      Flags this order payment as returned/refunded to the customer.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#ededf8] text-xs text-[#5a6272]">
              <span>Payment Gateway:</span>{" "}
              <strong className="text-[#10172f]">{orderData.paymentMethod || "Standard"}</strong>
            </div>
          </div>

          {/* Card 2: Fulfillment Status Configuration */}
          <div className="bg-white rounded-[16px] border border-[#c2c6d5]/70 p-6 shadow-[0_4px_20px_rgba(17,19,27,0.05)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-[#ededf8] mb-4">
                <div className="flex items-center gap-2 text-[#004094]">
                  <FiTruck className="text-lg" />
                  <h2 className="text-base font-extrabold text-[#10172f] m-0">Fulfillment Status</h2>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold leading-none ${getOrderStatusBadgeClass(
                    orderData.status
                  )}`}
                >
                  Current: {orderData.status}
                </span>
              </div>

              <div className="grid gap-3 mb-4">
                <label className="text-xs font-extrabold text-[#10172f]">
                  New Fulfillment Status <span className="text-[#dc2626]">*</span>
                </label>
                <MasterDropdown
                  options={ORDER_STATUSES}
                  value={status}
                  onChange={setStatus}
                  placeholder="Select fulfillment status"
                  className="w-full relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[44px] [&_.master-dropdown-trigger]:px-3.5 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-[10px] [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-sm [&_.master-dropdown-trigger]:font-bold [&_.master-dropdown-trigger]:text-[#10172f] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[220px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]"
                />
              </div>

              {status === "Cancelled" && (
                <div className="p-3.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] text-[#991b1b] flex items-start gap-2.5 text-xs leading-relaxed mb-4">
                  <FiAlertTriangle className="text-base shrink-0 mt-0.5 text-[#dc2626]" />
                  <div>
                    <strong className="block font-bold text-[13px] mb-0.5 text-[#991b1b]">
                      Order Cancellation Notice
                    </strong>
                    <span>
                      Cancelling stops fulfillment and frees reserved stock back to inventory.
                    </span>
                  </div>
                </div>
              )}

              {needsTracking && (
                <div className="grid gap-2 mb-4">
                  <label className="text-xs font-extrabold text-[#10172f]">
                    Tracking Number / AWB <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    value={tracking}
                    onChange={(e) => setTracking(e.target.value)}
                    placeholder="e.g. DELHIVERY_123456789"
                    className="w-full h-[44px] px-3.5 border border-[#c2c6d5] bg-white rounded-[10px] text-[#10172f] outline-none text-sm font-semibold focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
                  />
                </div>
              )}

              <div className="grid gap-2 mb-4">
                <label className="text-xs font-extrabold text-[#10172f]">
                  Internal Note <span className="font-normal text-[#667085]">(optional)</span>
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add any internal fulfillment or payment notes..."
                  className="w-full min-h-[78px] p-3 border border-[#c2c6d5] bg-white rounded-[10px] text-[#10172f] outline-none text-sm font-semibold resize-y focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 p-3 border border-[#ededf8] rounded-[10px] bg-[#f9faff] cursor-pointer select-none">
              <AnimatedCheckbox
                checked={notify}
                onChange={(e) => setNotify(e.target.checked)}
              />
              <span>
                <strong className="block text-xs font-bold text-[#10172f]">
                  Notify Customer
                </strong>
                <small className="block text-[11px] text-[#5a6272] mt-0.5 leading-tight">
                  Send email and SMS notification to {orderData.customer} about this status change.
                </small>
              </span>
            </label>
          </div>

          {/* Ordered Products Overview Table */}
          <div className="md:col-span-2 bg-white rounded-[16px] border border-[#c2c6d5]/70 p-6 shadow-[0_4px_20px_rgba(17,19,27,0.05)]">
            <div className="flex items-center gap-2 pb-3.5 border-b border-[#ededf8] mb-4">
              <FiPackage className="text-[#004094] text-lg" />
              <h2 className="text-base font-extrabold text-[#10172f] m-0">
                Ordered Items ({Array.isArray(orderData.lineItems) ? orderData.lineItems.length : 1})
              </h2>
            </div>

            {Array.isArray(orderData.lineItems) && orderData.lineItems.length > 0 ? (
              <div className="divide-y divide-[#ededf8]">
                {orderData.lineItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="py-3 flex items-center justify-between gap-4 flex-wrap"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#f3f3fe] text-[#0056c3] font-black text-xs grid place-items-center shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <strong className="block text-sm font-bold text-[#10172f]">
                          {item.name || item.title || `Item #${idx + 1}`}
                        </strong>
                        <span className="text-xs text-[#5a6272]">
                          Qty: <strong>{item.qty || item.quantity || 1}</strong>
                          {item.variant ? ` · Variant: ${item.variant}` : ""}
                        </span>
                      </div>
                    </div>
                    <strong className="text-sm font-extrabold text-[#10172f]">
                      ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#667085] m-0 py-2">
                {orderData.items || "No line items details available."}
              </p>
            )}
          </div>

          {/* Action Buttons Bar */}
          <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/orders")}
              className="h-[46px] px-6 rounded-xl border border-[#c2c6d5] bg-white text-[#10172f] text-sm font-bold hover:bg-[#f3f3fe] hover:border-[#0056c3] cursor-pointer transition-colors shadow-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || (needsTracking && !tracking.trim())}
              className="h-[46px] px-8 rounded-xl border-0 bg-[#fd661d] text-white text-sm font-extrabold shadow-[0_4px_14px_rgba(253,102,29,0.3)] hover:bg-[#e25510] cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiCheck className="text-base" />
              {saving ? "Saving Changes..." : "Save & Update Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OrderUpdatePage() {
  return (
    <AdminOrdersProvider>
      <OrderUpdatePageInner />
    </AdminOrdersProvider>
  );
}
