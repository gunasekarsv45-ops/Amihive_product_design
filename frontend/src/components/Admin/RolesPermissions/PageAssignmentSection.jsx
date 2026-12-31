import React, { useMemo, useState } from "react";
import { FiPlus, FiSearch, FiX } from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import { availablePages } from "./RolesPermissionsShared";

export default function PageAssignmentSection({
  selectedPages,
  setSelectedPages,
  pageAccess,
  setPageAccess,
}) {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState("All");

  const groups = [
    "All",
    "Overview",
    "Orders",
    "Products",
    "Marketing",
    "Finance",
    "User Management",
    "Customer Support",
    "Store Settings",
  ];

  const filteredPages = useMemo(() => {
    return availablePages.filter((page) => {
      const matchesSearch =
        !search.trim() ||
        page.name.toLowerCase().includes(search.toLowerCase()) ||
        page.group.toLowerCase().includes(search.toLowerCase()) ||
        page.description.toLowerCase().includes(search.toLowerCase());
      const matchesGroup = activeGroup === "All" || page.group === activeGroup;
      return matchesSearch && matchesGroup;
    });
  }, [search, activeGroup]);

  const selectedCount = useMemo(() => {
    return Object.values(selectedPages).filter(Boolean).length;
  }, [selectedPages]);

  const togglePage = (id) => {
    setSelectedPages((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const selectAll = () => {
    const updated = { ...selectedPages };
    filteredPages.forEach((p) => {
      updated[p.id] = true;
    });
    setSelectedPages(updated);
  };

  const clearAll = () => {
    const updated = { ...selectedPages };
    filteredPages.forEach((p) => {
      updated[p.id] = false;
    });
    setSelectedPages(updated);
  };

  const applyPreset = (preset) => {
    const newSelected = {};
    const newAccess = { ...pageAccess };

    if (preset === "admin") {
      availablePages.forEach((p) => {
        newSelected[p.id] = true;
        newAccess[p.id] = "Full Access";
      });
    } else if (preset === "orders") {
      availablePages.forEach((p) => {
        newSelected[p.id] = ["Dashboard", "Orders", "Returns", "Inventory", "Customers"].includes(p.id);
        newAccess[p.id] = "Full Access";
      });
    } else if (preset === "catalog") {
      availablePages.forEach((p) => {
        newSelected[p.id] = ["Dashboard", "Products", "Inventory", "Banners", "Coupons", "Reviews"].includes(p.id);
        newAccess[p.id] = "Full Access";
      });
    } else if (preset === "support") {
      availablePages.forEach((p) => {
        newSelected[p.id] = ["Dashboard", "Orders", "Returns", "Customers", "Customer Queries", "Reviews", "Legal & FAQs"].includes(p.id);
        newAccess[p.id] = ["Orders", "Returns", "Customers", "Customer Queries"].includes(p.id) ? "Full Access" : "Read Access";
      });
    } else if (preset === "finance") {
      availablePages.forEach((p) => {
        newSelected[p.id] = ["Dashboard", "Payments", "Analytics"].includes(p.id);
        newAccess[p.id] = "Full Access";
      });
    } else if (preset === "clear") {
      availablePages.forEach((p) => {
        newSelected[p.id] = false;
      });
    }

    setSelectedPages(newSelected);
    setPageAccess(newAccess);
  };

  return (
    <div className="mt-4.5 pt-3.5 border-t border-[#ededf8]">
      {/* Header & Badges */}
      <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <label className="text-[13px] font-extrabold text-[#191b23]">
            Pages &amp; Module Access
          </label>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              selectedCount > 0
                ? "bg-[#def6e5] text-[#138a42]"
                : "bg-[#ededf8] text-[#737785]"
            }`}
          >
            {selectedCount} of {availablePages.length} pages added
          </span>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            className="h-7 px-2.5 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] text-[11px] font-bold cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={selectAll}
          >
            Select Filtered
          </button>
          <button
            type="button"
            className="h-7 px-2.5 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] text-[11px] font-bold cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={clearAll}
          >
            Deselect Filtered
          </button>
        </div>
      </div>

      <p className="m-0 mb-2.5 text-xs text-[#424753] font-medium">
        Select which administration pages this role can access and configure their permissions level.
      </p>

      {/* Quick Presets */}
      <div className="flex items-center gap-2 mb-2.5 flex-wrap p-2 bg-[#f8faff] rounded-lg border border-[#ededf8]">
        <span className="text-[11px] font-bold text-[#667085]">Quick Presets:</span>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#c2c6d5] text-[#191b23] text-[11px] font-bold cursor-pointer hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={() => applyPreset("admin")}
        >
          Full Admin (All)
        </button>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#c2c6d5] text-[#191b23] text-[11px] font-bold cursor-pointer hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={() => applyPreset("orders")}
        >
          Orders &amp; Ops
        </button>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#c2c6d5] text-[#191b23] text-[11px] font-bold cursor-pointer hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={() => applyPreset("catalog")}
        >
          Catalog &amp; Content
        </button>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#c2c6d5] text-[#191b23] text-[11px] font-bold cursor-pointer hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={() => applyPreset("support")}
        >
          Support Agent
        </button>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#c2c6d5] text-[#191b23] text-[11px] font-bold cursor-pointer hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={() => applyPreset("finance")}
        >
          Finance
        </button>
        <button
          type="button"
          className="h-6 px-2 rounded-md bg-white border border-[#fed7d7] text-[#b91c1c] text-[11px] font-bold cursor-pointer hover:bg-[#fff5f5]"
          onClick={() => applyPreset("clear")}
        >
          Clear
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex gap-2 mb-2.5 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748b] text-sm pointer-events-none" />
          <input
            className="w-full h-[34px] border border-[#c2c6d5] rounded-md bg-white pl-8 pr-7 text-xs font-semibold text-[#191b23] outline-none transition-all focus:border-[#0056c3] focus:ring-1 focus:ring-[#0056c3]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pages (Orders, Returns, Banners...)"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 border-0 bg-transparent cursor-pointer text-[#667085] grid place-items-center"
            >
              <FiX size={13} />
            </button>
          )}
        </div>
        <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:w-full">
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              className={`h-[30px] px-2.5 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all border ${
                activeGroup === group
                  ? "bg-[#0056c3] text-white border-[#0056c3]"
                  : "bg-white text-[#424753] border-[#ededf8] hover:border-[#c2c6d5]"
              }`}
              onClick={() => setActiveGroup(group)}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Pages List */}
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filteredPages.length > 0 ? (
          filteredPages.map((page) => {
            const isSelected = !!selectedPages[page.id];
            const PageIcon = page.icon;

            return (
              <div
                key={page.id}
                className={`flex items-center justify-between gap-3 p-2.5 px-3 border rounded-[9px] cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#f0f6ff] border-[#93c5fd]"
                    : "bg-white border-[#ededf8] hover:bg-[#f8faff] hover:border-[#c2c6d5]"
                }`}
                onClick={() => togglePage(page.id)}
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <AnimatedCheckbox
                    checked={isSelected}
                    onChange={() => togglePage(page.id)}
                  />
                  <span
                    className={`w-7 h-7 rounded-md grid place-items-center text-sm shrink-0 ${
                      isSelected
                        ? "bg-[#dbeafe] text-[#0056c3]"
                        : "bg-[#f1f5f9] text-[#0056c3]"
                    }`}
                  >
                    <PageIcon />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="text-xs font-bold text-[#191b23] truncate">
                        {page.name}
                      </strong>
                      <span className="text-[10px] font-bold bg-[#f3f4f6] text-[#475569] px-1.5 py-0.5 rounded">
                        {page.group}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-bold text-[#138a42]">
                          ✓ Added
                        </span>
                      )}
                    </div>
                    <small className="text-[11px] text-[#424753] font-medium block truncate">
                      {page.description}
                    </small>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 w-[140px] max-md:w-[120px]"
                >
                  {isSelected ? (
                    <MasterDropdown
                      options={["Full Access", "Write Access", "Read Access"]}
                      value={pageAccess[page.id] || "Full Access"}
                      onChange={(val) => setPageAccess((prev) => ({ ...prev, [page.id]: val }))}
                    />
                  ) : (
                    <button
                      type="button"
                      className="h-8 px-2.5 rounded-md border border-[#c2c6d5] bg-white text-[#0056c3] text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1 w-full hover:bg-[#eff6ff] hover:border-[#0056c3]"
                      onClick={() => togglePage(page.id)}
                    >
                      <FiPlus size={12} /> Add Page
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-4 text-center text-[#424753] text-xs font-medium">
            No pages found matching &quot;{search}&quot;.
          </div>
        )}
      </div>
    </div>
  );
}
