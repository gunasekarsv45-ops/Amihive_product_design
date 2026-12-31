import React from "react";
import KpiCard from "../Universal/KpiCard";
import { PRODUCT_KPIS, buildProductKpis } from "./ProductsShared";

export default function ProductsKpis({ productsList, kpis, loading = false }) {
  const resolvedKpis =
    kpis || (productsList ? buildProductKpis(productsList) : PRODUCT_KPIS);
  const count = resolvedKpis.length;
  const gridCols =
    count === 4
      ? "grid-cols-2 min-[641px]:grid-cols-2 min-[1024px]:grid-cols-4"
      : count === 5
      ? "grid-cols-2 min-[641px]:grid-cols-3 min-[1280px]:grid-cols-5"
      : "grid-cols-2 min-[641px]:grid-cols-2 min-[1024px]:grid-cols-4";

  return (
    <section className={`grid ${gridCols} gap-3.5 mb-5 max-[640px]:gap-2.5`}>
      {resolvedKpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
