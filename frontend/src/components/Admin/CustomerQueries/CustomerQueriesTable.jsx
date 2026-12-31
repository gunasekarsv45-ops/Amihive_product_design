import React, { useState, useEffect } from "react";
import {
  FiEye,
  FiTrash2,
  FiCopy,
  FiMessageSquare,
  FiInbox,
  FiPlus,
  FiChevronRight,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import {
  StatusPill,
  PriorityPill,
  CategoryPill,
  getInitials,
  formatQueryDate,
} from "./CustomerQueriesShared";
import QueryCautionModal from "./QueryCautionModal";
import { useAdminSupport } from "../../../context/AdminSupportContext";

export default function CustomerQueriesTable() {
  const {
    filteredTickets = [],
    loading,
    selectedRowIds = [],
    toggleSelectRow,
    toggleSelectAll,
    openTicketDetail,
    deleteTicket,
    setIsCreateOpen,
    actionLoading,
  } = useAdminSupport();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [copiedOrderId, setCopiedOrderId] = useState(null);
  const [cautionTarget, setCautionTarget] = useState(null);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [filteredTickets.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredTickets.length);
  const displayedTickets = filteredTickets.slice(startIndex, endIndex);

  const handleCopyOrderId = (e, orderId) => {
    e.stopPropagation();
    if (!orderId) return;
    navigator.clipboard?.writeText(orderId);
    setCopiedOrderId(orderId);
    setTimeout(() => setCopiedOrderId(null), 1800);
  };

  const handleConfirmDelete = () => {
    if (!cautionTarget) return;
    deleteTicket(cautionTarget.id);
    setCautionTarget(null);
  };

  return (
    <>
      <div className="w-full relative z-10">
        {/* Desktop & Tablet Table View */}
        <div className="w-full overflow-x-auto max-md:hidden">
          <table className="w-full border-collapse border-spacing-0 min-w-[960px]">
            <thead>
              <tr className="h-11">
                <th className="w-11 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  <span
                    className="text-[11px] cursor-pointer select-none"
                    onClick={toggleSelectAll}
                    title="Toggle Select All"
                  >
                    #
                  </span>
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Order / Ticket
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Date
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Customer
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Category
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Order Ref
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Query
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Priority
                </th>
                <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Status
                </th>
                <th className="w-[90px] h-11 bg-[#f3f3fe] text-[#191b23] text-right text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: pageSize || 6 }).map((_, i) => (
                  <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                    <td className="px-4 text-center">
                      <div className="skeleton-shimmer w-4 h-4 mx-auto rounded-sm" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-4 w-20 rounded-md" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-3.5 w-24 rounded-md" />
                    </td>
                    <td className="px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="skeleton-shimmer w-[34px] h-[34px] shrink-0 rounded-full" />
                        <div className="flex flex-col gap-1">
                          <div className="skeleton-shimmer h-3.5 w-28 rounded-md" />
                          <div className="skeleton-shimmer h-2.5 w-36 rounded-md" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-5 w-24 rounded-md" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-4 w-18 rounded-md" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-3.5 w-40 rounded-md" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-6 w-16 rounded-full" />
                    </td>
                    <td className="px-4">
                      <div className="skeleton-shimmer h-6 w-20 rounded-full" />
                    </td>
                    <td className="px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                        <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : displayedTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="text-center py-9 px-4 text-[#424753] text-[13px] font-semibold"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#f3f3fe] text-[#0056c3] flex items-center justify-center text-xl mx-auto mb-3">
                      <FiInbox />
                    </div>
                    <h4 className="text-sm font-extrabold text-[#191b23] mb-1">
                      No Customer Queries Found
                    </h4>
                    <p className="text-xs text-[#737785] font-medium max-w-sm mx-auto mb-3">
                      No inquiries match your current filter selection. Clear filters or log an inbound query.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCreateOpen(true)}
                      className="h-8 px-3 rounded-lg border-0 bg-[#FD661D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#e05514] transition-all shadow-[0_4px_10px_rgba(253,102,29,0.25)]"
                    >
                      <FiPlus />
                      <span>Log Inbound Query</span>
                    </button>
                  </td>
                </tr>
              ) : (
                displayedTickets.map((t) => {
                  const repliesCount = (t.replies || []).length;
                  const isSelected = selectedRowIds.includes(t.id);

                  return (
                    <tr
                      key={t.id}
                      className={`h-[62px] transition-colors duration-160 hover:bg-[#fafbfe] ${
                        isSelected ? "!bg-[#f0f4ff]" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td
                        className="text-center px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AnimatedCheckbox
                          checked={isSelected}
                          onChange={() => toggleSelectRow(t.id)}
                        />
                      </td>

                      {/* Ticket # */}
                      <td className="px-4 text-[13px] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        <span
                          className="font-extrabold text-[#0056c3] cursor-pointer hover:underline text-[13px]"
                          onClick={() => openTicketDetail(t)}
                        >
                          {t.ticketNumber || `#AMI-${t.id}`}
                        </span>
                        {repliesCount > 0 && (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-[#737785] mt-0.5">
                            <FiMessageSquare className="text-[10px]" />
                            <span>
                              {repliesCount} {repliesCount === 1 ? "reply" : "replies"}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        {formatQueryDate(t.createdAt)}
                      </td>

                      {/* Customer */}
                      <td className="px-4 border-b border-[#ededf8] bg-inherit">
                        <div className="flex items-center gap-2.5">
                          <span className="w-[34px] h-[34px] text-[11px] font-extrabold rounded-full bg-[#004094] text-white grid place-items-center shrink-0">
                            {getInitials(t.fullName)}
                          </span>
                          <div>
                            <strong className="block text-[13px] font-medium text-[#191b23] leading-tight">
                              {t.fullName || "Patron Customer"}
                            </strong>
                            <small className="block text-[11px] font-medium text-[#191b23] mt-0.5 leading-tight">
                              {t.email || "—"}
                            </small>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        <CategoryPill category={t.category} />
                      </td>

                      {/* Order Ref */}
                      <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        {t.orderId ? (
                          <span
                            onClick={(e) => handleCopyOrderId(e, t.orderId)}
                            className="font-extrabold text-[#0056c3] cursor-pointer hover:underline text-[13px] inline-flex items-center gap-1.5"
                            title="Click to copy order reference"
                          >
                            <span>{t.orderId}</span>
                            <FiCopy className="text-[11px] text-[#737785]" />
                            {copiedOrderId === t.orderId && (
                              <span className="text-[10px] text-[#0b6b1d] font-bold">
                                Copied!
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-[#737785]">—</span>
                        )}
                      </td>

                      {/* Query Preview */}
                      <td className="px-4 text-[12.5px] font-medium text-[#424753] border-b border-[#ededf8] bg-inherit">
                        <p
                          onClick={() => openTicketDetail(t)}
                          className="text-[12.5px] font-medium text-[#424753] line-clamp-2 max-w-[240px] cursor-pointer hover:text-[#0056c3] transition-colors leading-[1.35] m-0"
                          title={t.message}
                        >
                          {t.message || "—"}
                        </p>
                      </td>

                      {/* Priority */}
                      <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        <PriorityPill priority={t.priority} />
                      </td>

                      {/* Status */}
                      <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                        <StatusPill status={t.status} />
                      </td>

                      {/* Actions */}
                      <td className="px-4 text-[13px] font-medium border-b border-[#ededf8] bg-inherit">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                            title="View inquiry details & reply"
                            onClick={() => openTicketDetail(t)}
                          >
                            <FiEye />
                          </button>
                          <button
                            type="button"
                            className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] disabled:opacity-50"
                            title="Delete inquiry"
                            disabled={actionLoading}
                            onClick={() => setCautionTarget(t)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card-Based Fallback View */}
        <MobileTableCards>
          {displayedTickets.map((t) => {
            const isSelected = selectedRowIds.includes(t.id);

            return (
              <MobileTableCard
                key={t.id}
                isSelected={isSelected}
                onToggle={() => toggleSelectRow(t.id)}
                onClick={() => openTicketDetail(t)}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[13.5px] font-extrabold text-[#004094]">
                      {t.ticketNumber || `#AMI-${t.id}`}
                    </span>
                    <span className="block text-sm font-normal text-[#191b23] mt-0.5">
                      {t.fullName || "Patron Customer"}
                    </span>
                    <small className="text-[11.5px] text-[#191b23] font-normal">
                      {t.email || "No email"}
                    </small>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-[#737785]">
                      {formatQueryDate(t.createdAt)}
                    </span>
                    <div className="flex gap-1 mt-1 justify-end">
                      <StatusPill status={t.status} />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-dashed border-[#ededf8] text-[11.5px] text-[#424753]">
                  <span>
                    {t.category || "General"} {t.orderId ? `· ${t.orderId}` : ""}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      className="w-7 h-7 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-xs text-[#424753] cursor-pointer hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] transition-colors"
                      title="Delete inquiry"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCautionTarget(t);
                      }}
                    >
                      <FiTrash2 />
                    </button>
                    <button
                      type="button"
                      className="w-7 h-7 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-xs text-[#424753] cursor-pointer hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] transition-colors"
                      title="View Details"
                      onClick={(e) => {
                        e.stopPropagation();
                        openTicketDetail(t);
                      }}
                    >
                      <FiChevronRight />
                    </button>
                  </div>
                </div>
              </MobileTableCard>
            );
          })}
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-4 bg-white rounded-xl border border-[#ededf8] mb-3 flex flex-col gap-2.5 shadow-[0_2px_8px_rgba(25,27,35,0.04)]"
              >
                <div className="flex justify-between items-center">
                  <div className="skeleton-shimmer h-4 w-24 rounded-md" />
                  <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                </div>
                <div className="skeleton-shimmer h-3.5 w-36 rounded-md" />
                <div className="skeleton-shimmer h-3 w-28 rounded-md" />
                <div className="skeleton-shimmer h-8 w-full rounded-lg mt-1" />
              </div>
            ))
          ) : displayedTickets.length === 0 ? (
            <div className="py-8 px-4 text-center text-[#424753] text-[13px] font-semibold">
              No inquiries found matching the filter criteria.
            </div>
          ) : null}
        </MobileTableCards>

        {/* Pagination Footer */}
        <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-white text-xs text-[#737785] font-semibold flex-wrap gap-3 rounded-b-xl">
          <div className="flex items-center gap-3">
            <span>
              Showing {displayedTickets.length === 0 ? 0 : startIndex + 1}–{endIndex} of{" "}
              {filteredTickets.length} inquiries
            </span>
            <div className="flex items-center gap-2 text-xs text-[#737785]">
              <span>Per page:</span>
              <MasterDropdown
                options={[5, 6, 10, 20]}
                value={pageSize}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setCurrentPage(1);
                }}
                dropUp
                compact
              />
            </div>
          </div>

          {/* Pagination Buttons matching image: < [1] [2] [3] > */}
          <AdminPagination
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Caution Delete Modal */}
      <QueryCautionModal
        isOpen={Boolean(cautionTarget)}
        onClose={() => setCautionTarget(null)}
        onConfirm={handleConfirmDelete}
        target={cautionTarget}
        actionLoading={actionLoading}
      />
    </>
  );
}
