
import React, { useState, useRef, useEffect } from "react";

export default function MasterDropdown({
  options = [],
  value,
  onChange = () => {},
  placeholder = "Select option",
  staticLabel,
  prefixIcon: PrefixIcon,
  rightAlign = false,
  fullWidth = false,
  dropUp = false,
  disableAutoDropUp = false,
  compact = false,
  className = "",
  style,
  maxHeight = "220px",
  menuClassName = "",
  onOpenChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [autoDropUp, setAutoDropUp] = useState(false);
  const dropdownRef = useRef(null);

  // Notify parent on open state changes
  useEffect(() => {
    if (onOpenChange) {
      onOpenChange(isOpen);
    }
  }, [isOpen, onOpenChange]);

  const isFullWidth =
    fullWidth ||
    style?.width === "100%" ||
    Boolean(className && /(?:^|\s)(?:w-full|flex-1)(?:\s|$)/.test(className));

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Auto-detect if menu should drop up when space below is limited
  useEffect(() => {
    if (isOpen && dropdownRef.current && !dropUp && !disableAutoDropUp) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;

      if (spaceBelow < 250 && rect.top > 220) {
        setAutoDropUp(true);
      } else {
        setAutoDropUp(false);
      }
    } else {
      setAutoDropUp(false);
    }
  }, [isOpen, dropUp, disableAutoDropUp]);

  // Bring open dropdown and all its ancestors completely to the front
  useEffect(() => {
    if (!isOpen || !dropdownRef.current) return;

    const elevatedParents = [];
    let parent = dropdownRef.current.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
      const computed = window.getComputedStyle(parent);
      if (
        computed.position !== "static" ||
        computed.overflow === "hidden" ||
        computed.overflowX === "auto" ||
        computed.overflowY === "auto"
      ) {
        elevatedParents.push({
          el: parent,
          prevZ: parent.style.zIndex,
        });
        parent.style.zIndex = "999999";
      }
      parent = parent.parentElement;
    }

    return () => {
      elevatedParents.forEach(({ el, prevZ }) => {
        el.style.zIndex = prevZ;
      });
    };
  }, [isOpen]);

  const isEffectiveDropUp = (!disableAutoDropUp && dropUp) || autoDropUp;

  const handleSelect = (option) => {
    if (
      typeof option === "object" &&
      typeof option.action === "function"
    ) {
      option.action();
    } else {
      const optionValue =
        typeof option === "object" ? option.value : option;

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
      ref={dropdownRef}
      data-dropdown-open={isOpen ? "true" : undefined}
      className={`
        master-dropdown-root relative select-none
        [font-family:Manrope,system-ui,sans-serif]
        ${isFullWidth ? "block w-full" : "inline-block w-fit"}
        ${isOpen ? "!z-[99999999]" : ""}
        ${compact ? "compact" : ""}
        ${className}
      `}
      style={{
        ...style,
        position: "relative",
        zIndex: isOpen ? 99999999 : (style?.zIndex || "auto"),
      }}
    >
      {/* Dropdown Trigger */}
      <div
        className={`
          ${isFullWidth ? "flex w-full box-border justify-between" : "inline-flex w-fit justify-center"}
          h-[34px]
          items-center gap-[6px]
          rounded-lg border border-[rgba(194,198,213,0.8)]
          bg-white px-3
          text-[12px] font-extrabold text-[#191b23]
          cursor-pointer whitespace-nowrap
          transition-all duration-[180ms] ease-in-out
          hover:bg-[#f8f9fe] hover:border-[#0056c3]
          ${
            isOpen
              ? "border-[#0056c3] shadow-[0_0_0_3px_rgba(0,86,195,0.12)]"
              : ""
          }
          ${
            compact
              ? "h-8 min-w-[52px] gap-[6px] px-[10px]"
              : ""
          }
        `}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span
          className="
            flex min-w-0 items-center gap-[6px]
            overflow-hidden text-ellipsis whitespace-nowrap
            text-[12px] font-extrabold text-[#191b23]
          "
        >
          {PrefixIcon && (
            <PrefixIcon className="shrink-0 text-[13px]" />
          )}

          {getLabel()}
        </span>

        {/* Dropdown Arrow */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          className={`
            h-[10px] w-[10px] shrink-0 fill-[#191b23]
            transition-transform duration-200
            ${isOpen ? "rotate-180" : ""}
          `}
        >
          <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z" />
        </svg>
      </div>

      {/* Dropdown Menu */}
      <div
        className={`
          absolute !z-[99999999]
          left-0
          ${isEffectiveDropUp
            ? "top-auto bottom-[calc(100%+4px)]"
            : "top-[calc(100%+4px)]"
          }
          ${rightAlign ? "left-auto right-0" : ""}
          ${isFullWidth ? "w-full min-w-full box-border" : "min-w-[160px]"}
          ${compact ? "min-w-[70px]" : ""}
          flex flex-col gap-[2px]
          overflow-y-auto
          overscroll-contain
          rounded-[9px] border border-[rgba(194,198,213,0.9)]
          bg-white p-1 pr-1.5
          shadow-[0_20px_50px_rgba(25,27,35,0.28)]
          transition-[opacity,transform,visibility]
          duration-[180ms]
          ease-in-out
          [scrollbar-width:thin]
          [scrollbar-color:#c2c6d5_transparent]
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-[#c2c6d5]
          [&::-webkit-scrollbar-thumb]:rounded-full
          hover:[&::-webkit-scrollbar-thumb]:bg-[#94a3b8]
          ${menuClassName}
          ${
            isOpen
              ? "visible pointer-events-auto translate-y-0 opacity-100"
              : `invisible pointer-events-none ${
                  isEffectiveDropUp
                    ? "translate-y-[6px]"
                    : "-translate-y-[6px]"
                } opacity-0`
          }
        `}
        style={{
          maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight || "220px",
        }}
      >
        {options.map((opt, i) => {
          const optValue =
            typeof opt === "object" ? opt.value : opt;

          const optLabel =
            typeof opt === "object" ? opt.label : opt;

          const isSelected =
            !staticLabel && optValue === value;

          return (
            <div
              key={optValue || i}
              className={`
                cursor-pointer whitespace-nowrap
                rounded-md px-3 py-2
                text-[12px] font-bold
                transition-[background-color,color]
                duration-[150ms]
                ${
                  isSelected
                    ? "bg-[#e7efff] text-[#004094] font-extrabold"
                    : "text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3]"
                }
              `}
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
