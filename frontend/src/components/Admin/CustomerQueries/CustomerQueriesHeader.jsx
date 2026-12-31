import React from "react";
import {
  FiCheckCircle,
  FiDownload,
  FiPlus,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";
import { useAdminSupport } from "../../../context/AdminSupportContext";

export default function CustomerQueriesHeader() {
  const { refreshTickets, setIsCreateOpen, loading, feedback, exportCSV } =
    useAdminSupport();

  return (
    <div className="flex flex-col gap-4 mb-5">
      {/* Toast Alert Feedback */}
      {feedback && (
        <div
          className={`p-3 rounded-[12px] text-xs font-bold flex items-center justify-between border shadow-sm transition-all duration-200 ${
            feedback.type === "success"
              ? "bg-[#dcfce7] border-[#bbf7d0] text-[#15803d]"
              : "bg-[#fee2e2] border-[#fecaca] text-[#b91c1c]"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <FiCheckCircle className="text-sm shrink-0" />
            ) : (
              <FiAlertCircle className="text-sm shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}

      {/* Main Header Row */}
      <div className="flex justify-between items-end gap-5 max-md:flex-col max-md:items-stretch max-md:gap-3.5">
        <div>
          <h1 className="text-[28px] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#191b23]">
            Customer Queries &amp; Support
          </h1>
          <p className="m-[6px_0_0] text-[13.5px] max-md:text-xs text-[#424753] font-medium leading-[1.4]">
            Review, investigate, and dispatch responses to inquiries submitted through the customer Help &amp; FAQ concierge desk.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-3 max-md:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportCSV(false)}
            className="h-[40px] max-md:h-[38px] rounded-[10px] px-3 max-md:px-2 inline-flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-xs hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] whitespace-nowrap"
            title="Export inquiries to CSV"
          >
            <FiDownload className="text-xs" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={refreshTickets}
            disabled={loading}
            className="h-[40px] max-md:h-[38px] rounded-[10px] px-3.5 max-md:px-2 inline-flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-xs hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] whitespace-nowrap disabled:opacity-50"
            title="Refresh customer queries"
          >
            <FiRefreshCw className={`text-xs ${loading ? "animate-spin text-[#0056c3]" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="h-[40px] max-md:h-[38px] rounded-[10px] px-4 max-md:px-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer transition-all duration-180 border-0 bg-[#FD661D] text-white shadow-[0_4px_12px_rgba(253,102,29,0.3)] hover:bg-[#e05514] whitespace-nowrap"
          >
            <FiPlus className="text-sm shrink-0" />
            <span>Log Query</span>
          </button>
        </div>
      </div>
    </div>
  );
}
