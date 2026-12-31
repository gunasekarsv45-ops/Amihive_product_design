import React from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";

export default function ReturnsBulkActions({
  filteredCount = 0,
  selectedCount = 0,
  allSelected = false,
  onToggleSelectAll,
  onClearSelection,
  onBulkAction,
  onBulkReject,
  onToast,
}) {
  const bulkOptions = [
    {
      label: "Approve selected",
      action: () => {
        if (selectedCount === 0) {
          if (onToast) onToast("Please select items first.");
        } else {
          onBulkAction("Approved");
        }
      },
    },
    {
      label: "Mark received",
      action: () => {
        if (selectedCount === 0) {
          if (onToast) onToast("Please select items first.");
        } else {
          onBulkAction("Received");
        }
      },
    },
    {
      label: "Reject selected",
      action: () => {
        if (selectedCount === 0) {
          if (onToast) onToast("Please select items first.");
        } else if (onBulkReject) {
          onBulkReject();
        } else {
          onBulkAction("Rejected");
        }
      },
    },
    {
      label: "Clear selection",
      action: () => {
        if (selectedCount === 0) {
          if (onToast) onToast("No items are currently selected.");
        } else {
          onClearSelection();
        }
      },
    },
  ];

  return (
    <div className="flex items-center gap-2.5 py-2.5 px-3 border-b border-[#ededf8] flex-wrap max-[650px]:gap-2 max-[650px]:py-2">
      <AnimatedCheckbox
        checked={allSelected}
        onChange={(e) => onToggleSelectAll(e.target.checked)}
      />
      <strong className="text-xs font-extrabold text-[#191b23]">{selectedCount} selected</strong>
      <span className="text-[11px] text-[#191b23] font-medium">Select all {filteredCount} on this page</span>
      <div className="ml-auto max-[650px]:hidden" />
      <button className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer" onClick={onClearSelection}>
        Clear selection
      </button>
      <MasterDropdown
        staticLabel="Bulk Actions"
        rightAlign
        options={bulkOptions}
      />
    </div>
  );
}
