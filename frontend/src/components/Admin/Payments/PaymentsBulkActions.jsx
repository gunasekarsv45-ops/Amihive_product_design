import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function PaymentsBulkActions({
  selectedRowIds = [],
  totalCount = 0,
  onToggleSelectAll,
  onClearSelection,
  onBulkRefund,
  onBulkRetry,
  onBulkExport,
}) {
  return (
    <div className="flex items-center gap-3 px-[18px] py-3 border-b border-[#ededf8] bg-white text-xs max-md:flex-wrap max-md:gap-2 max-md:p-2.5 max-md:px-3">
      <AnimatedCheckbox
        checked={totalCount > 0 && selectedRowIds.length === totalCount}
        onChange={onToggleSelectAll}
      />
      <strong className="text-xs font-extrabold text-[#191b23]">
        {selectedRowIds.length} selected
      </strong>
      <span className="text-[11px] text-[#424753] font-medium">
        Select all {totalCount} on this page
      </span>
      <div className="flex-1" />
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
          {
            label: "Issue Refunds",
            action: onBulkRefund,
          },
          {
            label: "Retry Selected",
            action: onBulkRetry,
          },
          {
            label: "Export Selected",
            action: onBulkExport,
          },
        ]}
      />
    </div>
  );
}
