import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function InventoryBulkActions({
  filteredCount = 0,
  selectedCount = 0,
  allSelected = false,
  onToggleSelectAll,
  onClearSelection,
  onAdjustStock,
  onBulkArchive,
  onBulkUnarchive,
  onExportSelected,
}) {
  const bulkOptions = [
    {
      label: selectedCount > 0 ? `Adjust stock (${selectedCount})` : "Adjust stock",
      action: onAdjustStock,
    },
    {
      label: selectedCount > 0 ? `Archive selected (${selectedCount})` : "Archive selected",
      action: onBulkArchive,
    },
    ...(onBulkUnarchive
      ? [
          {
            label: selectedCount > 0 ? `Mark In Stock (${selectedCount})` : "Mark In Stock",
            action: onBulkUnarchive,
          },
        ]
      : []),
    {
      label: selectedCount > 0 ? `Export selected CSV (${selectedCount})` : "Export selected CSV",
      action: onExportSelected,
    },
    {
      label: "Clear selection",
      action: onClearSelection,
    },
  ];

  return (
    <div className="py-2.5 px-3.5 bg-white border-b border-[#ededf8] flex items-center gap-2.5 text-xs flex-wrap relative z-20 max-md:p-2 max-md:px-3 max-md:text-[11px] max-md:gap-2">
      <AnimatedCheckbox
        checked={allSelected}
        onChange={(e) => onToggleSelectAll(e.target.checked)}
      />
      <strong className="text-xs font-extrabold text-[#191b23]">
        {selectedCount} selected
      </strong>
      <span className="text-[11px] text-[#424753] font-medium">
        Select all {filteredCount} on this page
      </span>
      <div className="ml-auto max-md:hidden" />
      <button
        type="button"
        className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer px-2 h-[34px] inline-flex items-center whitespace-nowrap hover:text-[#003882] hover:underline transition-colors"
        onClick={onClearSelection}
      >
        Clear selection
      </button>
      <div className="max-md:ml-auto">
        <MasterDropdown
          staticLabel={selectedCount > 0 ? `Bulk Actions (${selectedCount})` : "Bulk Actions"}
          rightAlign
          options={bulkOptions}
        />
      </div>
    </div>
  );
}
