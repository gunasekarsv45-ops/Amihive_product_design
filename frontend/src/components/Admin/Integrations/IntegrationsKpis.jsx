import React from "react";
import KpiCard from "../Universal/KpiCard";
import {
  FiAlertCircle,
  FiCheck,
  FiLink,
  FiPauseCircle,
  FiRefreshCw,
} from "react-icons/fi";

export const defaultKpiItems = [
  ["Total Integrations", "0", "0%", "vs last 7 days", "purple", FiLink],
  ["Active Integrations", "0", "0%", "vs last 7 days", "success", FiCheck],
  ["Inactive Integrations", "0", "0%", "vs last 7 days", "warning", FiPauseCircle],
  ["Failed Integrations", "0", "0%", "vs last 7 days", "danger", FiAlertCircle],
  ["Successful Syncs", "0", "0%", "vs last 7 days", "trust", FiRefreshCw],
];

export default function IntegrationsKpis({
  kpis = defaultKpiItems,
  loading = false,
}) {
  return (
    <section className="grid grid-cols-5 max-[1050px]:grid-cols-3 max-md:grid-cols-2 gap-3 max-md:gap-2 mb-5">
      {kpis.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
