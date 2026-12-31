
import React from "react";

export default function AnimatedToggle({
  checked = false,
  onChange = () => {},
  label = "Toggle switch",
  disabled = false,
  className = "",
  style,
}) {
  return (
    <div
      className={`inline-block align-middle select-none ${className}`}
      style={style}
    >
      <label className="relative inline-block h-[2em] w-[3.5em] align-middle text-[13.5px]">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          aria-label={label}
          className="peer absolute h-0 w-0 opacity-0"
        />

        {/* Track */}
        <span
          className={`
            absolute inset-0 rounded-[10px]
            transition-[background-color,box-shadow,opacity] duration-[400ms]
            ${checked ? "bg-[#0056C3]" : "bg-[rgb(182,182,182)]"}
            ${disabled ? "cursor-not-allowed opacity-[0.55]" : "cursor-pointer"}
            peer-focus:shadow-[0_0_1px_#2196F3]
          `}
        />

        {/* Thumb: preserve the original transform exactly */}
        <span
          className="pointer-events-none absolute bottom-[0.3em] left-[0.3em] h-[1.4em] w-[1.4em] rounded-[8px] bg-white transition-transform duration-[400ms]"
          style={{
            transform: checked
              ? "translateX(1.5em)"
              : "rotate(270deg)",
          }}
        />
      </label>
    </div>
  );
}
