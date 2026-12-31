import React from "react";
import KpiCard from "../Universal/KpiCard";

export default function AnalyticsKpis({
  kpis = [],
  loading = false,
  className = "",
}) {
  return (
    <section
      className={`grid grid-cols-2 max-md:gap-2 max-[1420px]:grid-cols-3 min-[1421px]:grid-cols-5 gap-3 max-sm:gap-2.5 mb-6 ${className}`}
    >
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
