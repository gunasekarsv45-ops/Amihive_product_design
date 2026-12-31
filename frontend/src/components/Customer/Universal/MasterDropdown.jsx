import React, { useState, useRef, useEffect } from "react";

export const masterDropdownCss = "";

export default function MasterDropdown({
  options = [],
  value,
  onChange = () => {},
  placeholder = "Select option",
  staticLabel,
  prefixIcon: PrefixIcon,
  rightAlign = false,
  fullWidth = false,
  maxHeight = "220px",
  className = "",
  style,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (option) => {
    if (typeof option === "object" && typeof option.action === "function") {
      option.action();
    } else {
      const optionValue = typeof option === "object" ? option.value : option;
      onChange(optionValue);
    }
    setIsOpen(false);
  };

  const getLabel = () => {
    if (staticLabel) return staticLabel;
    if (value === undefined || value === null || value === "") {
      return placeholder;
    }
    const found = options.find(
      (opt) => (typeof opt === "object" ? opt.value : opt) === value
    );
    if (!found) return String(value);
    return typeof found === "object" ? found.label : found;
  };

  return (
    <div
      className={`master-dropdown ${isOpen ? "open" : ""} ${
        fullWidth ? "full-width block w-full" : "inline-block w-fit"
      } font-['Manrope',system-ui,sans-serif] relative select-none ${className}`}
      ref={dropdownRef}
      style={{
        ...style,
        position: "relative",
        zIndex: isOpen ? 99999 : (style?.zIndex || "auto"),
      }}
    >
      <div
        className={`master-dropdown-trigger ${
          isOpen
            ? "open border-[#0056c3] shadow-[0_0_0_3px_rgba(0,86,195,0.12)]"
            : "border-[rgba(194,198,213,0.8)]"
        } ${
          fullWidth
            ? "w-full flex justify-between box-border"
            : "inline-flex justify-center"
        } h-[34px] bg-white border rounded-[8px] px-3 text-[12px] font-extrabold text-[#191b23] items-center gap-1.5 cursor-pointer transition-all duration-[180ms] ease-in-out whitespace-nowrap hover:bg-[#f8f9fe] hover:border-[#0056c3]`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="master-dropdown-label flex items-center gap-1.5 font-extrabold text-[#191b23] text-[12px] overflow-hidden text-ellipsis whitespace-nowrap">
          {PrefixIcon && <PrefixIcon className="text-[13px] shrink-0" />}
          {getLabel()}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          className={`master-dropdown-arrow w-[10px] h-[10px] fill-[#191b23] shrink-0 transition-transform duration-200 ease-in-out ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z" />
        </svg>
      </div>

      <div
        className={`master-dropdown-menu ${
          rightAlign ? "right-align left-auto right-0" : "left-0"
        } ${
          fullWidth ? "w-full min-w-full box-border" : "min-w-[160px]"
        } absolute top-[calc(100%+4px)] bg-white border border-[rgba(194,198,213,0.8)] rounded-[9px] shadow-[0_16px_40px_rgba(25,27,35,0.24)] z-[999999] p-1 pr-1.5 flex flex-col gap-[2px] overflow-y-auto overscroll-contain transition-all duration-[180ms] ease-in-out [scrollbar-width:thin] [scrollbar-color:#c2c6d5_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#c2c6d5] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#94a3b8] ${
          isOpen
            ? "opacity-100 visible pointer-events-auto translate-y-0 flex"
            : "opacity-0 invisible pointer-events-none -translate-y-1.5 hidden"
        }`}
        style={{
          maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight || "220px",
        }}
      >
        {options.map((opt, i) => {
          const optValue = typeof opt === "object" ? opt.value : opt;
          const optLabel = typeof opt === "object" ? opt.label : opt;
          const isSelected = !staticLabel && optValue === value;

          return (
            <div
              key={optValue || i}
              className={`master-dropdown-option rounded-[6px] py-2 px-3 text-[12px] cursor-pointer transition-colors duration-150 ease-in-out whitespace-nowrap ${
                isSelected
                  ? "selected bg-[#e7efff] text-[#004094] font-extrabold"
                  : "text-[#191b23] font-bold hover:bg-[#f3f3fe] hover:text-[#0056c3]"
              }`}
              onClick={() => handleSelect(opt)}
            >
              {optLabel}
            </div>
          );
        })}
      </div>
    </div>
  );
}
