import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function OrdersBulkActions({
  filteredCount,
  selectedCount,
  isAllSelected,
  onSelectAllToggle,
  onClearSelection,
  onBulkUpdateStatus,
  onBulkMarkPaid,
  onBulkPrintInvoices,
  onBulkExport,
}) {
  return (
    <div className="flex items-center gap-2.5 py-2.5 px-3 border-b border-[#ededf8] max-md:flex-wrap max-md:gap-2">
      <AnimatedCheckbox
        checked={filteredCount > 0 && isAllSelected}
        onChange={onSelectAllToggle}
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
        className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer hover:underline transition-all"
        onClick={onClearSelection}
      >
        Clear selection
      </button>
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={[
          {
            label: "Mark payment as paid",
            action: onBulkMarkPaid,
          },
          {
            label: "Update status",
            action: onBulkUpdateStatus,
          },
          {
            label: "Print invoices",
            action: onBulkPrintInvoices,
          },
          {
            label: "Export selected",
            action: onBulkExport,
          },
          {
            label: "Clear selection",
            action: onClearSelection,
          },
        ]}
      />
    </div>
  );
}
