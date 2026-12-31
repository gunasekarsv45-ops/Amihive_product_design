import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function SegmentsBulkActions({
  selected = [],
  totalCount = 0,
  onSelectAll = () => {},
  onClearSelection = () => {},
  onExportSelected = () => {},
}) {
  return (
    <div className="p-[10px_18px] max-[650px]:p-[8px_12px] bg-white border-b border-[#ededf8] flex items-center gap-2.5 text-xs text-[#191b23] max-[650px]:text-[11px] max-[650px]:flex-wrap max-[650px]:gap-2 box-border">
      <AnimatedCheckbox
        checked={totalCount > 0 && selected.length === totalCount}
        onChange={(e) => onSelectAll(e.target.checked)}
      />
      <strong className="text-[#191b23] font-extrabold text-xs max-[650px]:text-[11px]">
        {selected.length} selected
      </strong>
      <span className="text-[#424753] text-[11px] font-medium">
        Select all {totalCount} on this page
      </span>
      <div className="flex-1 max-[650px]:hidden" />
      <button
        type="button"
        className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer p-0 transition-colors duration-200 hover:text-[#003882] hover:underline"
        onClick={onClearSelection}
      >
        Clear selection
      </button>
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={[
          { label: "Export selected CSV", action: onExportSelected },
          { label: "Clear selection", action: onClearSelection },
        ]}
      />
    </div>
  );
}
