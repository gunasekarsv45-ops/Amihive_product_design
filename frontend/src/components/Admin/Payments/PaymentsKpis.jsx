import React from "react";
import KpiCard from "../Universal/KpiCard";

export default function PaymentsKpis({ kpis = [], loading = false }) {
  return (
    <section className="grid grid-cols-2 md:grid-cols-3 min-[1350px]:grid-cols-6 gap-2 md:gap-3.5 mb-5">
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
