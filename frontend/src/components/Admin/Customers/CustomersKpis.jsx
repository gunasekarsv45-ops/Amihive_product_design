  import React from "react";
  import { FiUsers, FiUserCheck, FiUserPlus, FiAlertCircle } from "react-icons/fi";
  import KpiCard from "../Universal/KpiCard";

  export const defaultCustomerKpis = [
    ["Total Customers", "0", null, null, "purple", FiUsers],
    ["Active Customers", "0", null, null, "green", FiUserCheck],
    ["New Customers", "0", null, null, "blue", FiUserPlus],
    ["Avg. Customer Spend", "₹0", null, null, "orange", FiUsers],
    ["Support Tickets", "0", null, null, "red", FiAlertCircle],
  ];

  export default function CustomersKpis({ kpis = defaultCustomerKpis, loading = false }) {
    return (
      <section className="grid grid-cols-5 max-[1200px]:grid-cols-3 max-[900px]:grid-cols-2 max-[650px]:grid-cols-2 gap-3.5 max-[900px]:gap-2.5 max-[650px]:gap-2 mb-[18px] max-[650px]:mb-3.5">
        {kpis.map((x) => (
          <KpiCard key={x[0]} item={x} loading={loading} />
        ))}
      </section>
    );
  }
