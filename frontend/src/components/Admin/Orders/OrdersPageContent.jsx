import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiDownload, FiPlus, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import OrdersKpis from "./OrdersKpis";
import OrdersFilters from "./OrdersFilters";
import OrdersBulkActions from "./OrdersBulkActions";
import OrdersTable from "./OrdersTable";
import OrdersToast from "./OrdersToast";
import { ORDER_TABS } from "./OrdersShared";
import { useAdminOrders } from "../../../context/AdminOrdersContext";
import { matchesDateFilter, parseDateRangeValue } from "../../../utils/dateRange";
import { OrdersContentSkeleton } from "../skeletons/OrdersAdminSkeleton";

export default function OrdersPageContent({ initialData }) {
  // Consume Admin Orders Context hook
  const {
    orders = [],
    stats = null,
    loading = false,
    updating = false,
    error = null,
    customers = [],
    products = [],
    orderCount = 0,
    toast: contextToast,
    setToast: setContextToast,
    fetchOrders,
    updateOrderStatus,
    updateOrderPaymentStatus,
    createOrder: apiCreateOrder,
  } = useAdminOrders();

  // Use live orders from Context (with initialData fallback if provided)
  const ordersList = useMemo(() => {
    if (Array.isArray(initialData) && initialData.length > 0 && orders.length === 0) {
      return initialData;
    }
    return Array.isArray(orders) ? orders : [];
  }, [orders, initialData]);

  const navigate = useNavigate();
  const location = useLocation();
  const [selected, setSelected] = useState([]);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [shippingFilter, setShippingFilter] = useState("All");
  // "All Time" = no date filter. The date picker now really filters the list.
  const [dateFilter, setDateFilter] = useState("All Time");
  const [drawer, setDrawer] = useState(null);
  const [localToast, setLocalToast] = useState(null);

  // Toast handed over by the Create Order page after a successful create
  useEffect(() => {
    const handedToast = location.state?.toast;
    if (handedToast) {
      setLocalToast(handedToast);
      window.setTimeout(() => setLocalToast(null), 3500);
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDateFiltered = Boolean(parseDateRangeValue(dateFilter));

  // Orders inside the selected date range (all orders when "All Time")
  const dateFilteredOrders = useMemo(() => {
    if (!isDateFiltered) return ordersList;
    return ordersList.filter((o) => matchesDateFilter(o.rawDate || o.date, dateFilter));
  }, [ordersList, dateFilter, isDateFiltered]);

  const displayTotal = isDateFiltered
    ? dateFilteredOrders.length
    : orderCount > 0
    ? orderCount
    : ordersList.length;

  const counts = useMemo(() => {
    return Object.fromEntries(
      ORDER_TABS.map((t) => [
        t,
        t === "All"
          ? dateFilteredOrders.length
          : dateFilteredOrders.filter(
              (o) =>
                String(o.status || "").toLowerCase() === String(t).toLowerCase()
            ).length,
      ])
    );
  }, [dateFilteredOrders]);

  const filtered = useMemo(() => {
    return dateFilteredOrders.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchTab =
        tab === "All" ||
        String(o.status || "").toLowerCase() === String(tab).toLowerCase();

      const matchSearch =
        !q ||
        [
          o.id,
          o.customer,
          o.email,
          o.phone,
          o.shipping,
          o.payment,
          o.status,
        ].some((v) => String(v || "").toLowerCase().includes(q));

      const matchPayment =
        paymentFilter === "All" ||
        String(o.payment || "").toLowerCase() ===
          String(paymentFilter).toLowerCase();

      const matchStatus =
        statusFilter === "All" ||
        String(o.status || "").toLowerCase() ===
          String(statusFilter).toLowerCase();

      const matchShipping =
        shippingFilter === "All" ||
        String(o.shipping || "").toLowerCase() ===
          String(shippingFilter).toLowerCase();

      return (
        matchTab &&
        matchSearch &&
        matchPayment &&
        matchStatus &&
        matchShipping
      );
    });
  }, [dateFilteredOrders, tab, search, paymentFilter, statusFilter, shippingFilter]);

  const toggle = (id) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    );

  const handleUpdateStatus = (target, options = {}) => {
    const orderObj = Array.isArray(target)
      ? ordersList.find((o) => o.id === target[0])
      : target;
    const cleanId = orderObj
      ? String(orderObj.rawId != null ? orderObj.rawId : orderObj.id).replace(/^#/, "")
      : "1";
    navigate(`/orders/edit/${encodeURIComponent(cleanId)}`, {
      state: { order: orderObj, ...options },
    });
  };

  const handleUpdatePayment = (order) => {
    handleUpdateStatus(order, { focus: "payment" });
  };

  const handleSelectAllToggle = (e) => {
    setSelected(e.target.checked ? filtered.map((x) => x.id) : []);
  };

  const handleClearSelection = () => {
    if (selected.length === 0) {
      setLocalToast({
        title: "No selection",
        message: "No orders are currently selected.",
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    } else {
      setSelected([]);
    }
  };

  const handleBulkMarkPaid = () => {
    if (selected.length === 0) {
      setLocalToast({
        title: "No orders selected",
        message: "Please select orders first to mark payment as paid.",
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    } else {
      updateOrderPaymentStatus({ ids: selected, paymentStatus: "PAID" })
        .then(() => {
          setSelected([]);
        })
        .catch((err) => {
          console.error("Bulk mark paid failed:", err);
        });
    }
  };

  const handleBulkUpdateStatus = () => {
    if (selected.length === 0) {
      setLocalToast({
        title: "No orders selected",
        message: "Please select orders first.",
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    } else {
      const firstSelected = ordersList.find((o) => o.id === selected[0]);
      const cleanId = firstSelected
        ? String(firstSelected.rawId != null ? firstSelected.rawId : firstSelected.id).replace(/^#/, "")
        : selected[0];
      navigate(`/orders/edit/${encodeURIComponent(cleanId)}`, {
        state: { order: firstSelected, selectedIds: selected, focus: "status" },
      });
    }
  };

  const handleBulkPrintInvoices = () => {
    if (selected.length === 0) {
      setLocalToast({
        title: "No orders selected",
        message: "Please select orders first.",
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    } else {
      setLocalToast({
        title: "Invoices printed",
        message: `${selected.length} invoices generated.`,
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    }
  };

  const handleBulkExport = () => {
    if (selected.length === 0) {
      setLocalToast({
        title: "No orders selected",
        message: "Please select orders first.",
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    } else {
      setLocalToast({
        title: "Export complete",
        message: `${selected.length} orders exported.`,
      });
      window.setTimeout(() => setLocalToast(null), 3000);
    }
  };

  const activeToast = localToast || contextToast;

  return (
    <div className="p-6 md:px-7 md:py-9 max-md:px-3 max-md:py-3.5 max-md:pb-7 max-sm:px-2.5 max-sm:py-3.5 max-sm:pb-6 max-w-full">
      {/* Top Header Actions */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-row max-md:items-center max-md:justify-between max-md:gap-2.5 max-md:mb-4 max-sm:flex-col max-sm:items-start">
        <div>
          <h1 className="m-0 text-[30px] font-extrabold tracking-[-0.02em] leading-[1.2] text-[#191b23] max-md:text-[22px]">
            Orders Management
          </h1>
          <p className="mt-1.5 mb-0 text-[13.5px] font-medium text-[#424753] max-md:text-xs max-md:leading-[1.4]">
            Manage purchases, payments, fulfillment and shipping from one place.
          </p>
        </div>
        <div className="flex gap-2.5 shrink-0 max-sm:w-full">
          <button
            type="button"
            disabled={loading || updating}
            onClick={fetchOrders}
            className="h-[42px] rounded-[10px] px-3.5 flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-50 max-md:h-[38px] max-md:px-2.5 max-md:text-xs"
            title="Refresh orders from server"
          >
            <FiRefreshCw className={loading || updating ? "animate-spin text-[#0056c3]" : ""} />
            <span className="max-sm:hidden">Refresh</span>
          </button>
          <button
            type="button"
            className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-md:h-[38px] max-md:px-3.5 max-md:text-xs max-sm:flex-1 max-sm:h-10"
            onClick={handleBulkExport}
          >
            <FiDownload /> Export
          </button>
          <button
            type="button"
            className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] max-md:h-[38px] max-md:px-3.5 max-md:text-xs max-sm:flex-1 max-sm:h-10"
            onClick={() => navigate("/orders/create")}
          >
            <FiPlus /> Create Order
          </button>
        </div>
      </div>

      {/* Error Banner with Retry */}
      {error && (
        <div className="mb-4 p-3.5 px-4 rounded-xl bg-[#fee2e2] border border-[#fca5a5] flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="text-base shrink-0" />
            <span>
              <strong>Error loading orders:</strong> {error}
            </span>
          </div>
          <button
            type="button"
            onClick={fetchOrders}
            className="px-3 py-1 bg-white border border-[#fca5a5] rounded-lg text-xs font-bold text-[#991b1b] hover:bg-[#fff5f5] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Live KPIs */}
      <OrdersKpis ordersList={ordersList} loading={loading} stats={stats} />

      <div
        className={`grid grid-cols-1 items-start gap-4 mb-[18px] transition-all duration-250 ease-in-out ${
          drawer ? "lg:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]" : ""
        }`}
      >
        <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden">
          <OrdersFilters
            tab={tab}
            setTab={setTab}
            counts={counts}
            displayTotal={displayTotal}
            search={search}
            setSearch={setSearch}
            paymentFilter={paymentFilter}
            setPaymentFilter={setPaymentFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            shippingFilter={shippingFilter}
            setShippingFilter={setShippingFilter}
            onApplyFilters={() => {
              setLocalToast({
                title: "Filters ready",
                message: "Filter options applied to order list.",
              });
              window.setTimeout(() => setLocalToast(null), 2500);
            }}
          />

          <OrdersBulkActions
            filteredCount={filtered.length}
            selectedCount={selected.length}
            isAllSelected={
              filtered.length > 0 && selected.length === filtered.length
            }
            onSelectAllToggle={handleSelectAllToggle}
            onClearSelection={handleClearSelection}
            onBulkUpdateStatus={handleBulkUpdateStatus}
            onBulkMarkPaid={handleBulkMarkPaid}
            onBulkPrintInvoices={handleBulkPrintInvoices}
            onBulkExport={handleBulkExport}
          />

          <div className="mt-3.5 relative">
            {updating && (
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#e8f0fe] overflow-hidden z-10">
                <div className="h-full bg-[#0056c3] animate-pulse w-full" />
              </div>
            )}
            <OrdersTable
              orders={filtered}
              loading={loading || updating}
              selected={selected}
              activeOrderId={drawer?.id}
              onToggle={toggle}
              onViewDetails={(order) =>
                setDrawer((curr) => (curr?.id === order.id ? null : order))
              }
              onUpdateStatus={handleUpdateStatus}
              onUpdatePayment={handleUpdatePayment}
              totalCount={displayTotal}
            />
          </div>
        </section>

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
                title="Order Details"
                onClose={() => setDrawer(null)}
                onEdit={() => handleUpdateStatus(drawer)}
                onUpdatePayment={() => handleUpdatePayment(drawer)}
                onToast={(msg) => {
                  setLocalToast({ title: "Order Action", message: msg });
                  window.setTimeout(() => setLocalToast(null), 3000);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {activeToast && <OrdersToast toast={activeToast} />}
      </AnimatePresence>
    </div>
  );
}