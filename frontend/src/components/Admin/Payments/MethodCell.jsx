import React from "react";
import { methodIcon } from "./PaymentsShared";

export default function MethodCell({ method }) {
  const Icon = methodIcon(method);

  let iconColors = "bg-[#f0e9ff] text-[#7851db]";
  if (method === "UPI") {
    iconColors = "bg-[#fff2e8] text-[#ff7a00]";
  } else if (method === "Card") {
    iconColors = "bg-[#e9efff] text-[#176cec]";
  } else if (method === "Net Banking") {
    iconColors = "bg-[#eef0f4] text-[#4e5c75]";
  }

  return (
    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#191b23]">
      <span className={`w-[26px] h-[26px] rounded-md grid place-items-center text-sm shrink-0 ${iconColors}`}>
        <Icon />
      </span>
      <span>{method}</span>
    </div>
  );
}
