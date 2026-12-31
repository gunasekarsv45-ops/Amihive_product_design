import React from "react";

const statusClasses = {
  published: "bg-[#def6e5] text-[#138a42]",
  pending: "bg-[#fff0d8] text-[#d66c00]",
  flagged: "bg-[#ffe8eb] text-[#d32f2f]",
  rejected: "bg-[#fee2e2] text-[#991b1b]",
};

export default function StatusPill({ status }) {
  const key = status?.toLowerCase();
  const cls = statusClasses[key] || "bg-[#ededf8] text-[#191b23]";
  return (
    <span
      className={`inline-flex items-center justify-center h-6 px-3 rounded-full text-[11px] font-extrabold whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
