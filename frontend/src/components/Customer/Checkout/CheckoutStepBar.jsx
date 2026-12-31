import React from "react";
import { FiCheck } from "react-icons/fi";

const STEPS = [
  { id: "address", label: "Address", number: 1 },
  { id: "payment", label: "Payment", number: 2 },
  { id: "review",  label: "Review",  number: 3 },
];
const ORDER = ["address", "payment", "review", "processing", "success"];

export default function CheckoutStepBar({ step }) {
  const current = ORDER.indexOf(step);

  return (
    <div className="flex items-center justify-center gap-2.5 py-4 px-4 border-b border-gray-100 bg-white">
      {STEPS.map((s, i) => {
        const done   = ORDER.indexOf(s.id) < current;
        const active = s.id === step;
        return (
          <React.Fragment key={s.id}>
            {i > 0 && (
              <div
                className={`h-[2px] w-8 rounded-full transition-colors ${
                  done || active ? "bg-[#123B3A]" : "bg-gray-200"
                }`}
              />
            )}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  done
                    ? "bg-[#34745F] text-white"
                    : active
                    ? "bg-[#123B3A] text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {done ? <FiCheck className="text-xs stroke-[3]" /> : s.number}
              </div>
              <span
                className={`text-xs font-semibold ${
                  active
                    ? "text-[#123B3A] font-bold"
                    : done
                    ? "text-[#171B1B]"
                    : "text-gray-400"
                }`}
              >
                {s.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
