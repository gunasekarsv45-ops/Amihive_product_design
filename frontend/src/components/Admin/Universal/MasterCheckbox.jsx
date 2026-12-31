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
  const isChecked = !!checked;

  return (
    <label
      className={`
        relative inline-flex shrink-0
        cursor-pointer select-none
        items-center justify-center
        align-middle
        [-webkit-tap-highlight-color:transparent]
        ${disabled ? "pointer-events-none cursor-not-allowed opacity-50" : "group"}
        ${className}
      `}
      style={{
        "--cb-size": `${size}px`,
        "--cb-color": color,
        "--cb-bg-focus": "rgba(0, 37, 36, 0.15)",
        "--cb-border": "#717978",
      }}
    >
      {/* Hidden Native Checkbox */}
      <input
        type="checkbox"
        checked={isChecked}
        onChange={onChange}
        disabled={disabled}
        id={id}
        name={name}
        aria-label={ariaLabel}
        className="pointer-events-none absolute m-0 h-0 w-0 opacity-0"
      />

      {/* Checkbox Wrapper */}
      <span
        className={`
          relative block
          h-[var(--cb-size)]
          w-[var(--cb-size)]
          rounded-[5px]
          transition-transform duration-200
          ease-[cubic-bezier(0.4,0,0.2,1)]
          group-hover:scale-[1.06]
          group-active:scale-[0.92]
          ${isChecked ? "animate-[master-checkbox-bounce_0.28s_cubic-bezier(0.4,0,0.2,1)]" : ""}
        `}
      >
        {/* Checkbox Background */}
        <span
          className={`
            absolute inset-0
            rounded-[5px]
            border-[1.5px]
            transition-all duration-200
            ease-[cubic-bezier(0.4,0,0.2,1)]
            ${isChecked ? "bg-[var(--cb-color)] border-[var(--cb-color)]" : "bg-white border-[var(--cb-border)]"}
          `}
        />

        {/* SVG Checkmark */}
        <svg
          className={`
            absolute inset-0 m-auto
            h-[78%] w-[78%]
            text-white
            transition-transform duration-200
            ease-[cubic-bezier(0.4,0,0.2,1)]
            ${isChecked ? "scale-100" : "scale-0"}
          `}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 12L10 18L20 6"
            stroke="currentColor"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="40"
            strokeDashoffset={isChecked ? 0 : 40}
            className="transition-all duration-[250ms] ease-in-out"
            style={{
              transitionDelay: isChecked ? "80ms" : "0ms",
            }}
          />
        </svg>
      </span>
    </label>
  );
}
