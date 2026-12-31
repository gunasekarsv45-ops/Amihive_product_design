import React from "react";
import KpiCard from "../Universal/KpiCard";
import { useAdminSupport } from "../../../context/AdminSupportContext";

export default function CustomerQueriesKpis() {
  const { kpis, loading } = useAdminSupport();

  return (
    <section className="grid grid-cols-2 max-md:gap-2 max-[1100px]:grid-cols-3 min-[1101px]:grid-cols-6 gap-3 mb-5">
      {kpis.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
