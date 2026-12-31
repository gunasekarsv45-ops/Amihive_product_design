import React, { useState } from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import QueryCautionModal from "./QueryCautionModal";
import { useAdminSupport } from "../../../context/AdminSupportContext";

export default function CustomerQueriesBulkActions() {
  const {
    filteredTickets = [],
    selectedRowIds = [],
    toggleSelectAll,
    clearSelection,
    bulkUpdateStatus,
    bulkDelete,
    exportCSV,
    actionLoading,
  } = useAdminSupport();

  const [bulkCautionOpen, setBulkCautionOpen] = useState(false);

  const isAllSelected =
    filteredTickets.length > 0 &&
    selectedRowIds.length === filteredTickets.length;

  const handleConfirmBulkDelete = () => {
    bulkDelete();
    setBulkCautionOpen(false);
  };

  return (
    <>
      <div className="flex items-center gap-2.5 py-2.5 px-3 border-b border-[#ededf8] text-xs font-bold text-[#191b23] bg-white relative z-20 max-md:flex-wrap">
        <AnimatedCheckbox
          checked={isAllSelected}
          onChange={toggleSelectAll}
        />
        <strong className="text-xs font-extrabold text-[#191b23]">
          {selectedRowIds.length} selected
        </strong>
        <span
          className="text-[11px] text-[#424753] font-medium cursor-pointer hover:text-[#0056c3]"
          onClick={toggleSelectAll}
        >
          Select all {filteredTickets.length} on this page
        </span>

        <div className="ml-auto" />

        {selectedRowIds.length > 0 && (
          <button
            type="button"
            onClick={clearSelection}
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer hover:underline transition-all mr-2"
          >
            Clear selection
          </button>
        )}

        <MasterDropdown
          staticLabel="Bulk Actions"
          rightAlign
          disabled={actionLoading || selectedRowIds.length === 0}
          options={[
            {
              label: "Mark In Progress",
              action: () => bulkUpdateStatus("IN_PROGRESS"),
            },
            {
              label: "Mark Resolved",
              action: () => bulkUpdateStatus("RESOLVED"),
            },
            {
              label: "Mark Closed",
              action: () => bulkUpdateStatus("CLOSED"),
            },
            {
              label: "Export Selected (CSV)",
              action: () => exportCSV(true),
            },
            {
              label: "Delete Selected",
              action: () => setBulkCautionOpen(true),
            },
          ]}
        />
      </div>

      <QueryCautionModal
        isOpen={bulkCautionOpen}
        onClose={() => setBulkCautionOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        target={{ count: selectedRowIds.length, isBulk: true }}
        actionLoading={actionLoading}
      />
    </>
  );
}
