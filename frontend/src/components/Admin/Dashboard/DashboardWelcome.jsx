import React, { useMemo } from "react";
import MasterDatePicker from "../Universal/MasterDatePicker";

export default function DashboardWelcome({ dateFilter, setDateFilter, userName = "Admin" }) {
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <section className="flex flex-col min-[651px]:flex-row min-[651px]:items-start justify-between items-stretch gap-2.5 min-[651px]:gap-5 mb-5">
      <div>
        <h1 className="m-0 text-[20px] min-[651px]:text-[28px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#191b23]">
          {greeting}, {userName} 👋
        </h1>
        <p className="mt-1.5 text-[12px] min-[651px]:text-[13px] text-[#424753] font-medium">
          Here’s what’s happening with your store today.
        </p>
      </div>
      <MasterDatePicker value={dateFilter} onChange={setDateFilter} rightAlign />
    </section>
  );
}
