import React, { useState, useRef, useEffect, useMemo } from "react";

export const searchableSelectCss = "";
import {
  FiSearch,
  FiX,
  FiCheck,
  FiChevronDown,
} from "react-icons/fi";

/**
 * SearchableDatabaseSelect
 * Searchable dropdown for selecting database orders or customers.
 *
 * Fixes:
 *  - id / phone can be numbers; every field is converted with String() before searching
 *    (the old `item.id.toLowerCase()` crashed the page while typing).
 *  - Key presses inside the search box no longer bubble to global shortcuts.
 *  - Results are ranked: names starting with the typed letters first, then word-starts,
 *    then anything else that contains the text.
 */

const norm = (v) => (v === null || v === undefined ? "" : String(v).toLowerCase());

export default function SearchableDatabaseSelect({
  type = "order",
  items = [],
  value = "",
  placeholder = "Select or search...",
  onSelect = () => {},
  className = "",
  style = {},
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const wrapRef = useRef(null);
  const searchInputRef = useRef(null);

  const safeItems = Array.isArray(items) ? items : [];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Filter + rank database records
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return safeItems;

    // Which fields are searchable, and which one is the "title" used for ranking
    const titleOf = (item) =>
      type === "order" ? norm(item.customer) : norm(item.name);

    const fieldsOf = (item) =>
      type === "order"
        ? [item.id, item.customer, item.email, item.product]
        : [item.name, item.email, item.phone, item.mobile, item.id];

    const scored = [];
    safeItems.forEach((item, index) => {
      if (!item) return;
      const matches = fieldsOf(item).some((f) => norm(f).includes(q));
      if (!matches) return;

      const title = titleOf(item);
      let rank = 3; // matches somewhere else (email / phone / id)
      if (title.startsWith(q)) rank = 0; // name starts with the letters typed
      else if (title.split(/[\s.\-_]+/).some((w) => w.startsWith(q))) rank = 1; // a word in the name starts with it
      else if (title.includes(q)) rank = 2; // name contains it

      scored.push({ item, rank, index, title });
    });

    scored.sort(
      (a, b) =>
        a.rank - b.rank ||
        a.title.localeCompare(b.title) ||
        a.index - b.index
    );

    return scored.map((s) => s.item);
  }, [safeItems, query, type]);

  // Find selected database item
  const selectedItem = safeItems.find((it) =>
    type === "order"
      ? String(it.id) === String(value)
      : it.name === value || String(it.id) === String(value)
  );

  // Display selected value
  const getDisplayLabel = () => {
    if (selectedItem) {
      if (type === "order") {
        return `${selectedItem.id} — ${selectedItem.customer} (${selectedItem.product})`;
      }

      return `${selectedItem.name} · ${selectedItem.email}`;
    }

    return value || placeholder;
  };

  const handlePick = (item) => {
    onSelect(item);
    setIsOpen(false);
    setQuery("");
  };

  // Keep typing inside the search box from triggering page-level shortcuts
  const stopKey = (e) => {
    e.stopPropagation();
    if (e.nativeEvent && e.nativeEvent.stopImmediatePropagation) {
      e.nativeEvent.stopImmediatePropagation();
    }
  };

  const handleSearchKeyDown = (e) => {
    stopKey(e);
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault(); // never submit / navigate on Enter
      if (filtered.length > 0) handlePick(filtered[0]);
    }
  };

  return (
    <div
      ref={wrapRef}
      data-dropdown-open={isOpen ? "true" : undefined}
      className={`relative w-full font-['Manrope',system-ui,sans-serif] ${isOpen ? "!z-[99999999]" : ""} ${className}`}
      style={style}
    >
      {/* Trigger Button */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex h-[42px] w-full box-border items-center justify-between gap-2 rounded-[9px] border bg-white px-3 text-[13px] font-semibold text-[#191b23] transition-all duration-[180ms] ease-in-out hover:border-[#0056c3] hover:bg-[#f8f9fe] max-[640px]:h-10 max-[640px]:px-[10px] max-[640px]:text-xs ${
          isOpen
            ? "border-[#0056c3] shadow-[0_0_0_3px_rgba(0,86,195,0.12)]"
            : "border-[#c2c6d5]"
        }`}
      >
        <span
          className={`min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left ${
            !selectedItem && !value
              ? "font-medium text-[#737785]"
              : ""
          }`}
        >
          {getDisplayLabel()}
        </span>

        {selectedItem && (
          <span className="flex-shrink-0 whitespace-nowrap rounded-full bg-[#def6e5] px-[7px] py-0.5 text-[10.5px] font-extrabold text-[#138a42] max-[640px]:px-[6px] max-[640px]:py-[1.5px] max-[640px]:text-[9.5px]">
            ✓ Database
          </span>
        )}

        <FiChevronDown
          className={`flex-shrink-0 text-sm text-[#667085] transition-transform duration-[180ms] ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          onKeyDown={stopKey}
          onKeyUp={stopKey}
          onKeyPress={stopKey}
          className="absolute left-0 right-0 top-[calc(100%+4px)] !z-[99999999] box-border flex flex-col gap-[6px] rounded-[10px] border border-[rgba(194,198,213,0.9)] bg-white p-2 shadow-[0_18px_45px_rgba(25,27,35,0.22)] animate-[dbSelectFadeIn_180ms_cubic-bezier(0.16,1,0.3,1)] max-[640px]:rounded-[9px] max-[640px]:p-[6px] max-[640px]:shadow-[0_14px_35px_rgba(25,27,35,0.28)]"
        >
          {/* Search Input */}
          <div className="box-border flex h-[38px] items-center gap-2 rounded-lg border border-[#c2c6d5] bg-white px-[10px] focus-within:border-[#0056c3] focus-within:shadow-[0_0_0_2.5px_rgba(0,86,195,0.12)] max-[640px]:h-9 max-[640px]:px-2">
            <FiSearch className="flex-shrink-0 text-[15px] text-[#667085]" />

            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              autoComplete="off"
              spellCheck={false}
              placeholder={
                type === "order"
                  ? "Search Order ID, Customer, or Product..."
                  : "Search Customer name, email, or phone..."
              }
              className="w-full border-0 bg-transparent text-[12.5px] font-semibold text-[#191b23] outline-none placeholder:text-[#737785] focus:outline-none max-[640px]:text-xs"
            />

            {query && (
              <button
                type="button"
                title="Clear query"
                onClick={() => setQuery("")}
                className="grid flex-shrink-0 cursor-pointer place-items-center rounded p-0.5 text-[#737785] transition-colors hover:bg-[#ededf8] hover:text-[#191b23]"
              >
                <FiX size={13} />
              </button>
            )}
          </div>

          {/* Results List */}
          <div className="flex max-h-[220px] flex-col gap-0.5 overflow-y-auto py-0.5 max-[640px]:max-h-[180px] max-[640px]:[-webkit-overflow-scrolling:touch]">
            {filtered.length > 0 ? (
              filtered.map((item) => {
                const isSelected =
                  type === "order"
                    ? String(item.id) === String(value)
                    : item.name === value || String(item.id) === String(value);

                return (
                  <div
                    key={item.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handlePick(item)}
                    className={`box-border flex cursor-pointer items-center justify-between gap-2 rounded-[7px] px-[10px] py-2 transition-all duration-150 hover:bg-[#f3f3fe] max-[640px]:px-2 max-[640px]:py-[7px] ${
                      isSelected ? "bg-[#e7efff]" : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      {type === "order" ? (
                        <>
                          <div className="flex items-center gap-[6px] overflow-hidden text-ellipsis whitespace-nowrap text-[12.5px] font-extrabold text-[#191b23] max-[640px]:flex-wrap max-[640px]:whitespace-normal max-[640px]:break-words max-[640px]:text-xs max-[640px]:leading-[1.35]">
                            <span className="text-[#0056c3]">
                              {item.id}
                            </span>

                            <span>·</span>

                            <span>{item.customer}</span>
                          </div>

                          <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-medium text-[#667085] max-[640px]:whitespace-normal max-[640px]:break-words max-[640px]:text-[10.5px] max-[640px]:leading-[1.35]">
                            {item.product}{" "}
                            {item.variant ? `(${item.variant})` : ""} ·{" "}
                            {item.total ||
                              `₹${(item.amount || 0).toLocaleString("en-IN")}`}{" "}
                            · {item.status}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-[6px] overflow-hidden text-ellipsis whitespace-nowrap text-[12.5px] font-extrabold text-[#191b23] max-[640px]:flex-wrap max-[640px]:whitespace-normal max-[640px]:break-words max-[640px]:text-xs max-[640px]:leading-[1.35]">
                            <span>{item.name}</span>

                            {item.segment && (
                              <span className="flex-shrink-0 rounded bg-[#e7efff] px-[6px] py-px text-[10px] font-medium text-[#0056c3]">
                                {item.segment}
                              </span>
                            )}
                          </div>

                          <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] font-medium text-[#667085] max-[640px]:whitespace-normal max-[640px]:break-words max-[640px]:text-[10.5px] max-[640px]:leading-[1.35]">
                            {item.email}{" "}
                            {item.phone ? `· ${item.phone}` : ""}
                          </div>
                        </>
                      )}
                    </div>

                    {isSelected && (
                      <FiCheck
                        className="flex-shrink-0 text-[#0056c3]"
                        size={14}
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <div className="px-[10px] py-[14px] text-center text-xs font-semibold text-[#737785]">
                No matching{" "}
                {type === "order" ? "orders" : "customers"} found in database.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}