import React from "react";
import { gatewayKind, gatewayLabel } from "./PaymentsShared";

export default function GatewayCell({ gateway }) {
  const kind = gatewayKind(gateway);

  let markColors = "bg-[#eef3ff] text-[#176cec]";
  if (kind === "upi") {
    markColors = "bg-[#fff1e6] text-[#f27400]";
  } else if (kind === "paytm") {
    markColors = "bg-[#e8f5ff] text-[#1484c7]";
  } else if (kind === "card") {
    markColors = "bg-[#f3f4f8] text-[#26324d]";
  }

  return (
    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#191b23]">
      <span className={`min-w-[24px] h-[22px] px-1.5 rounded-md grid place-items-center text-[10px] font-black ${markColors}`}>
        {gatewayLabel(gateway)}
      </span>
      <span>{gateway}</span>
    </div>
  );
}
