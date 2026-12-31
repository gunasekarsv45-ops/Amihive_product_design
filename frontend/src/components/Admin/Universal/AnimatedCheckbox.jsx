import React from "react";

export default function AnimatedCheckbox({
  checked,
  onChange,
  disabled,
  className = "",
  id,
  name,
  ariaLabel,
}) {
  return (
    <label
      className={`
        relative inline-flex items-center justify-center align-middle
        select-none [-webkit-tap-highlight-color:transparent]
        ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        ${className}
      `}
    >
      <input
        type="checkbox"
        checked={!!checked}
        onChange={onChange}
        disabled={disabled}
        id={id}
        name={name}
        aria-label={ariaLabel}
        className="peer absolute h-0 w-0 opacity-0"
      />

      <span
        className="
          relative block h-[18px] w-[18px] rounded-[5px]
          transition-transform duration-200 ease-in-out
          peer-checked:animate-[checkbox-bounce_0.3s_cubic-bezier(0.4,0,0.2,1)]
          peer-focus-visible:after:absolute
          peer-focus-visible:after:-inset-[4px]
          peer-focus-visible:after:rounded-[8px]
          peer-focus-visible:after:shadow-[0_0_0_3px_#dbeafe]
          peer-disabled:cursor-not-allowed
          peer-not-disabled:group-hover:scale-[1.08]
          peer-active:scale-[0.92]
        "
      >
        <span
          className={`
            absolute inset-0 rounded-[5px] border-[1.5px]
            transition-all duration-200 ease-in-out
            ${
              checked
                ? "border-[#0056c3] bg-[#0056c3]"
                : "border-[#c2c6d5] bg-white"
            }
          `}
        />

        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`
            absolute inset-0 m-auto h-[80%] w-[80%]
            text-white transition-transform duration-200 ease-in-out
            ${checked ? "scale-100" : "scale-0"}
          `}
        >
          <path
            d="M4 12L10 18L20 6"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="40"
            strokeDashoffset={checked ? "0" : "40"}
            className="transition-[stroke-dashoffset] duration-300 [transition-delay:100ms]"
          />
        </svg>
      </span>
    </label>
  );
}
