import React from "react";

export default function MasterCheckbox({
  checked,
  onChange,
  disabled = false,
  className = "",
  id,
  name,
  size = 18,
  color = "#002524",
  ariaLabel,
}) {
  return (
    <label
      className={`master-checkbox group relative inline-flex items-center justify-center cursor-pointer select-none align-middle shrink-0 [-webkit-tap-highlight-color:transparent] ${
        disabled ? "disabled opacity-50 cursor-not-allowed pointer-events-none" : ""
      } ${className}`}
      style={{
        "--cb-size": `${size}px`,
        "--cb-color": color,
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      <input
        type="checkbox"
        checked={checked !== undefined ? !!checked : undefined}
        defaultChecked={checked === undefined ? undefined : undefined}
        onChange={onChange}
        disabled={disabled}
        id={id}
        name={name}
        aria-label={ariaLabel}
        className="peer absolute opacity-0 w-0 h-0 m-0 pointer-events-none"
      />
      <div className="cb-wrapper relative block w-full h-full rounded-[5px] transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.06] group-active:scale-[0.92] group-has-[:checked]:animate-[master-checkbox-bounce_0.28s_cubic-bezier(0.4,0,0.2,1)]">
        <div className="cb-bg absolute inset-0 rounded-[5px] border-[1.5px] border-[#717978] bg-white transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-has-[:focus-visible]:shadow-[0_0_0_3px_rgba(0,37,36,0.15)] group-has-[:checked]:bg-[var(--cb-color)] group-has-[:checked]:border-[var(--cb-color)]" />
        <svg
          className="cb-icon absolute inset-0 m-auto w-[78%] h-[78%] text-white scale-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-has-[:checked]:scale-100 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            className="cb-check-path transition-[stroke-dashoffset] duration-250 ease-out delay-[80ms] [stroke-dasharray:40] [stroke-dashoffset:40] group-has-[:checked]:[stroke-dashoffset:0]"
            d="M4 12L10 18L20 6"
            stroke="currentColor"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </label>
  );
}
