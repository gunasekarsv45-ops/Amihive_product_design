import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function CustomersBulkActions({
  selected = [],
  totalCount = 0,
  onSelectAll = () => {},
  onClearSelection = () => {},
  onExportSelected = () => {},
}) {
  return (
    <div className="p-[10px_12px] max-[650px]:p-[8px_12px] bg-white border-b border-[#edf0f6] flex items-center gap-2.5 max-[650px]:gap-2 text-[12px] max-[650px]:text-[11px] max-[650px]:flex-wrap max-[650px]:box-border">
      <AnimatedCheckbox
        checked={totalCount > 0 && selected.length === totalCount}
        onChange={(e) => onSelectAll(e.target.checked)}
      />
      <strong className="text-[12px] max-[650px]:text-[11px] font-extrabold text-[#191b23]">
        {selected.length} selected
      </strong>
      <span className="text-[11px] text-[#667085] font-medium">
        Select all {totalCount} on this page
      </span>
      <div className="ml-auto max-[650px]:hidden" />
      <button
        type="button"
        className="border-0 bg-transparent text-[#0056c3] hover:text-[#003882] text-[11px] font-extrabold cursor-pointer px-1 py-0 transition-colors duration-150"
        onClick={onClearSelection}
      >
        Clear selection
      </button>
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={[
          { label: "Export selected CSV", action: onExportSelected },
          { label: "Clear selection", action: () => onSelectAll(false) },
        ]}
      />
    </div>
  );
}
