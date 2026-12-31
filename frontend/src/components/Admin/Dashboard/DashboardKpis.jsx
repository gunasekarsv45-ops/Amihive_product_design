import React from "react";
import KpiCard from "../Universal/KpiCard";
import { defaultKpiPlaceholders } from "./DashboardShared";

export default function DashboardKpis({ items = defaultKpiPlaceholders, loading = false }) {
  const displayItems = items && items.length > 0 ? items : defaultKpiPlaceholders;

  return (
    <section className="grid grid-cols-2 min-[641px]:grid-cols-3 min-[1401px]:grid-cols-6 gap-2.5 min-[641px]:gap-3 mb-6">
      {displayItems.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
