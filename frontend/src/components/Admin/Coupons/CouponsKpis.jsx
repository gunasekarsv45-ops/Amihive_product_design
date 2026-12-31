import React from "react";
import KpiCard from "../Universal/KpiCard";

export default function CouponsKpis({ kpis = [], loading = false }) {
  return (
    <section className="grid grid-cols-5 max-[1100px]:grid-cols-3 max-md:grid-cols-2 gap-3 max-md:gap-2 mb-5 max-md:mb-3.5">
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
