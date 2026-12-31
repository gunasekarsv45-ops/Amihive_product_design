import React from "react";
import KpiCard from "../Universal/KpiCard";
import { FiShield, FiUserCheck, FiUsers } from "react-icons/fi";

export const defaultRolesPermissionsKpis = [
  ["Total Roles", "0", null, null, "purple", FiUsers],
  ["Active Roles", "0", null, null, "success", FiShield],
  ["Custom Roles", "0", null, null, "warning", FiShield],
  ["Users with Roles", "0", null, null, "danger", FiUserCheck],
  ["Permission Groups", "12", null, "configured modules", "trust", FiShield],
];

export default function RolesPermissionsKpis({
  kpis = defaultRolesPermissionsKpis,
  loading = false,
}) {
  return (
    <section className="grid grid-cols-2 max-md:gap-2 max-[1250px]:grid-cols-3 min-[1251px]:grid-cols-5 gap-3.5 max-sm:gap-2 mb-6">
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
