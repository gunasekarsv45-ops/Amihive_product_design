import React from "react";
import KpiCard from "../Universal/KpiCard";
import { INVENTORY_KPIS } from "./InventoryShared";

export default function InventoryKpis({
  kpis = INVENTORY_KPIS,
  loading = false,
  onSelectKpi,
}) {
  return (
    <section className="grid grid-cols-6 max-[1400px]:grid-cols-3 max-[650px]:grid-cols-2 gap-3 max-[650px]:gap-2 mb-6 max-[650px]:mb-3.5">
      {kpis.map((item) => (
        <KpiCard
          item={item}
          key={item[0]}
          loading={loading}
          onClick={onSelectKpi ? () => onSelectKpi(item[0]) : undefined}
        />
      ))}
    </section>
  );
}
