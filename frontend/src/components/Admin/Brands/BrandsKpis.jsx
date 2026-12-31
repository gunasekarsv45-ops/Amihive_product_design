import React from "react";
import KpiCard from "../Universal/KpiCard";
import { buildBrandKpis } from "./BrandsShared";

export default function BrandsKpis({ brands = [], products = [], kpis = null, loading = false }) {
  const kpiItems = buildBrandKpis(brands, products, kpis);

  return (
    <section className="grid grid-cols-4 gap-3.5 mb-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-2 max-[640px]:gap-2.5">
      {kpiItems.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
