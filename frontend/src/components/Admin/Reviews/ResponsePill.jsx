import React from "react";

export default function ResponsePill({ response }) {
  return response === "Replied" ? (
    <span className="inline-flex items-center justify-center h-6 px-2.5 rounded-full text-[11px] font-extrabold bg-[#def6e5] text-[#138a42]">
      Replied
    </span>
  ) : (
    <span className="text-[#424753] font-medium">-</span>
  );
}
