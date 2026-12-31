import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function CouponsBulkActions({
  selected = [],
  totalCount = 0,
  onToggleSelectAll,
  onClearSelection,
  onExportSelectedCsv,
  onBulkDelete,
}) {
  return (
    <div className="p-[10px_12px] bg-[#f8f9fc] border-b border-[#ededf8] flex items-center gap-2.5 text-xs">
      <AnimatedCheckbox
        checked={totalCount > 0 && selected.length === totalCount}
        onChange={onToggleSelectAll}
      />
      <strong className="text-[#191b23] font-extrabold text-xs">{selected.length} selected</strong>
      <span className="text-[#424753] text-[11px] font-medium">Select all {totalCount} on this page</span>
      <div style={{ flex: 1 }} />
      <button
        className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer p-0 hover:text-[#003882] hover:underline transition-colors"
        type="button"
        onClick={onClearSelection}
      >
        Clear selection
      </button>
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={[
          { label: "Export selected CSV", action: onExportSelectedCsv },
          ...(onBulkDelete ? [{ label: "Delete selected", action: onBulkDelete }] : []),
          { label: "Clear selection", action: onClearSelection },
        ]}
      />
    </div>
  );
}
