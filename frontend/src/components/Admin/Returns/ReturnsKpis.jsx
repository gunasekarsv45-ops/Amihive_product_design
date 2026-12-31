import React from "react";
import KpiCard from "../Universal/KpiCard";
import { RETURN_KPIS, buildReturnKpis } from "./ReturnsShared";

export default function ReturnsKpis({ returnsList, kpis, loading = false }) {
  const resolvedKpis =
    kpis || (returnsList ? buildReturnKpis(returnsList) : RETURN_KPIS);

  return (
    <section className="grid grid-cols-6 gap-3 mb-6 max-[1400px]:grid-cols-3 max-[640px]:grid-cols-2 max-[640px]:gap-2">
      {resolvedKpis.map((item) => (
        <KpiCard item={item} key={item[0]} loading={loading} />
      ))}
    </section>
  );
}
