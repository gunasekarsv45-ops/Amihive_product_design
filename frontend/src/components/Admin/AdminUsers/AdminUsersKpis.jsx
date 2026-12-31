import React from "react";
import KpiCard from "../Universal/KpiCard";
import { FiShield, FiUserMinus, FiUserPlus, FiUsers } from "react-icons/fi";

export const defaultAdminUsersKpis = [
  ["Total Admin Users", "0", null, null, "purple", FiUsers],
  ["Active Users", "0", null, null, "success", FiShield],
  ["New Users", "0", null, null, "warning", FiUserPlus],
  ["Inactive Users", "0", null, null, "danger", FiUserMinus],
  ["Super Admins", "0", null, null, "trust", FiShield],
];

export default function AdminUsersKpis({ kpis = defaultAdminUsersKpis, loading = false }) {
  return (
    <section className="grid grid-cols-2 max-md:gap-2 max-[1250px]:grid-cols-3 min-[1251px]:grid-cols-5 gap-3.5 max-sm:gap-2 mb-6">
      {kpis.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
