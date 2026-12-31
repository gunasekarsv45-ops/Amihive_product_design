import React from "react";

export default function StatusPill({ status }) {
  const s = status?.toLowerCase();
  let colorClasses = "bg-[#ededf8] text-[#191b23]";
  if (s === "success") {
    colorClasses = "bg-[#def6e5] text-[#138a42]";
  } else if (s === "pending") {
    colorClasses = "bg-[#fff0d8] text-[#d66c00]";
  } else if (s === "failed" || s === "chargeback") {
    colorClasses = "bg-[#ffe2df] text-[#b12626]";
  } else if (s === "refunded") {
    colorClasses = "bg-[#ede8ff] text-[#674ccd]";
  }

  return (
    <span
      className={`inline-flex items-center justify-center h-6 px-3 rounded-full text-[11px] font-extrabold whitespace-nowrap ${colorClasses}`}
    >
      {status}
    </span>
  );
}
