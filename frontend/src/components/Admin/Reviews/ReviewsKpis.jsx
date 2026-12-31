import React from "react";
import KpiCard from "../Universal/KpiCard";

export default function ReviewsKpis({ kpis = [], loading = false }) {
  return (
    <section className="grid grid-cols-6 max-[1400px]:grid-cols-3 max-sm:grid-cols-2 gap-3 max-sm:gap-2.5 mb-6">
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
