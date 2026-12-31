import React from "react";
import KpiCard from "../Universal/KpiCard";
import { buildVariantKpis } from "./VariantsShared";

export default function VariantsKpis({ colors = [], sizes = [], products = [], kpis = null, loading = false }) {
  const kpiItems = buildVariantKpis(colors, sizes, products, kpis);

  return (
    <section className="grid grid-cols-4 gap-3.5 mb-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-2 max-[640px]:gap-2.5">
      {kpiItems.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
