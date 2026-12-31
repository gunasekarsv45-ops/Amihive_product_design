import React from "react";
import KpiCard from "../Universal/KpiCard";
import {
  FiShoppingBag,
  FiClock,
  FiPackage,
  FiCheckCircle,
  FiRotateCcw,
} from "react-icons/fi";

export default function OrdersKpis({ ordersList = [], loading = false, stats = null }) {
  const totalCount =
    stats?.totalOrders != null ? stats.totalOrders : ordersList.length;

  const pendingCount =
    stats?.pendingOrders != null
      ? stats.pendingOrders
      : ordersList.filter((o) => {
          const s = String(o.status || "").toLowerCase();
          return s === "pending" || s === "placed";
        }).length;

  const processingCount =
    stats?.processingOrders != null
      ? stats.processingOrders
      : ordersList.filter((o) => {
          const s = String(o.status || "").toLowerCase();
          return (
            s === "processing" ||
            s === "packed" ||
            s === "shipped" ||
            s === "out for delivery"
          );
        }).length;

  const deliveredCount =
    stats?.deliveredOrders != null
      ? stats.deliveredOrders
      : ordersList.filter(
          (o) => String(o.status || "").toLowerCase() === "delivered"
        ).length;

  const cancelledCount =
    stats?.cancelledOrders != null
      ? stats.cancelledOrders + (stats.returnedOrders || 0)
      : ordersList.filter((o) => {
          const s = String(o.status || "").toLowerCase();
          return s === "cancelled" || s === "returned";
        }).length;

  const deliveredPct =
    totalCount > 0
      ? `(${((deliveredCount / totalCount) * 100).toFixed(1)}% completion)`
      : "(0% completion)";

  const cancelledPct =
    totalCount > 0
      ? `(${((cancelledCount / totalCount) * 100).toFixed(1)}% of orders)`
      : "(0% of orders)";

  return (
    <section className="grid grid-cols-5 gap-3.5 mb-5 max-[1250px]:grid-cols-3 max-[640px]:grid-cols-2 max-[640px]:gap-2.5">
      <KpiCard
        loading={loading}
        item={[
          "Total Orders",
          totalCount.toLocaleString("en-IN"),
          null,
          totalCount === 1 ? "1 order recorded" : `${totalCount} orders total`,
          "trust",
          FiShoppingBag,
        ]}
      />
      <KpiCard
        loading={loading}
        item={[
          "Pending",
          pendingCount.toLocaleString("en-IN"),
          null,
          pendingCount > 0 ? "Needs attention" : "Queue clear",
          "warning",
          FiClock,
        ]}
      />
      <KpiCard
        loading={loading}
        item={[
          "Processing",
          processingCount.toLocaleString("en-IN"),
          null,
          processingCount > 0 ? "Being fulfilled" : "No active fulfillment",
          "action",
          FiPackage,
        ]}
      />
      <KpiCard
        loading={loading}
        item={[
          "Delivered",
          deliveredCount.toLocaleString("en-IN"),
          null,
          deliveredPct,
          "success",
          FiCheckCircle,
        ]}
      />
      <KpiCard
        loading={loading}
        item={[
          "Cancelled / Returned",
          cancelledCount.toLocaleString("en-IN"),
          null,
          cancelledPct,
          "danger",
          FiRotateCcw,
        ]}
      />
    </section>
  );
}
