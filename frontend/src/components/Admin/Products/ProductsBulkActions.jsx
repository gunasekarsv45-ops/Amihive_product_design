import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function ProductsBulkActions({
  filteredCount = 0,
  selectedCount = 0,
  allSelected = false,
  onToggleSelectAll,
  onClearSelection,
  onBulkPublish,
  onBulkArchive,
  onBulkUnarchive,
  onBulkDelete,
  onBulkExport,
  onBulkImport,
}) {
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
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={[
          {
            label: "Publish selected",
            action: onBulkPublish,
          },
          {
            label: "Archive selected",
            action: onBulkArchive,
          },
          {
            label: "Unarchive selected",
            action: onBulkUnarchive,
          },
          ...(onBulkDelete
            ? [
                {
                  label: "Delete selected",
                  action: onBulkDelete,
                },
              ]
            : []),
          {
            label: "Export selected CSV",
            action: onBulkExport,
          },
          ...(onBulkImport
            ? [
                {
                  label: "Bulk import CSV",
                  action: onBulkImport,
                },
              ]
            : []),
          {
            label: "Clear selection",
            action: onClearSelection,
          },
        ]}
      />
    </div>
  );
}
