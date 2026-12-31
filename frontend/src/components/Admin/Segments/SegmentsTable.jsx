import React, { useState, useEffect } from "react";
import { FiUsers, FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import { segmentIconMap } from "./SegmentsShared";

const segmentIconBgMap = {
  vip: "bg-[#0056c3]",
  new: "bg-[#7c4dff]",
  spenders: "bg-[#fd661d]",
  discount: "bg-[#16a34a]",
  repeat: "bg-[#ff4e86]",
  inactive: "bg-[#d77a00]",
  birthday: "bg-[#7c4dff]",
  corporate: "bg-[#004094]",
};

export default function SegmentsTable({
  segments = [],
  loading = false,
  totalSegmentsCount = 0,
  selected = [],
  activeSegmentId = null,
  onToggleSelect = () => {},
  onSelectAll = () => {},
  onView = () => {},
  onEdit = () => {},
  onDelete = () => {},
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalSegmentsCount || segments.length;
  const totalPages = Math.max(1, Math.ceil(segments.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, segments.length);
  const paginatedSegments = segments.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [segments.length, totalPages, currentPage]);

  return (
    <>
      <div className="overflow-x-auto max-[980px]:hidden">
        <table className="w-full min-w-[900px] border-collapse border-spacing-0">
          <thead>
            <tr className="h-11 bg-[#f3f3fe] border-b border-[#ededf8]">
              <th className="w-12 pl-[18px] pr-2 text-center rounded-tl-[10px] text-xs font-extrabold text-[#191b23] uppercase tracking-[0.04em] align-middle">
                <AnimatedCheckbox
                  checked={segments.length > 0 && selected.length === segments.length}
                  onChange={(e) => onSelectAll(e.target.checked)}
                />
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Segment Name
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Type
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Customers
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Created On
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Last Updated
              </th>
              <th className="h-11 text-xs font-extrabold text-[#191b23] text-left px-[18px] whitespace-nowrap uppercase tracking-[0.04em] align-middle">
                Status
              </th>
              <th className="w-[130px] px-3.5 text-center rounded-tr-[10px] text-xs font-extrabold text-[#191b23] uppercase tracking-[0.04em] align-middle">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[60px] border-b border-[#ededf8]">
                  <td className="w-12 pl-[18px] pr-2 text-center align-middle">
                    <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 skeleton-shimmer rounded-full shrink-0" />
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px]"><div className="h-5 skeleton-shimmer rounded-full w-16" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-[18px]"><div className="h-5 skeleton-shimmer rounded-full w-16" /></td>
                  <td className="px-3.5 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <div className="w-[34px] h-[34px] skeleton-shimmer rounded-lg" />
                      <div className="w-[34px] h-[34px] skeleton-shimmer rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : paginatedSegments.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#667085]">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <p className="text-sm font-semibold text-[#191b23]">No customer segments available.</p>
                    <p className="text-xs text-[#737785]">Try adjusting your search criteria or create a new segment.</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedSegments.map((segment) => {
                const Icon = segmentIconMap[segment.icon] || FiUsers;
                const iconBg = segmentIconBgMap[segment.icon] || "bg-[#0056c3]";
                const isSelected = activeSegmentId === segment.id;
                const isTypeCustom = String(segment.type || "").toLowerCase() === "custom";
                const isActive = String(segment.status || "").toLowerCase() === "active";

                return (
                  <tr
                    key={segment.id}
                    className={`h-[60px] border-b border-[#ededf8] transition-colors duration-200 hover:bg-[#faf8ff] ${
                      isSelected ? "bg-[#f0f5ff]" : ""
                    }`}
                  >
                    <td className="w-12 pl-[18px] pr-2 text-center align-middle">
                      <AnimatedCheckbox
                        checked={selected.includes(segment.id)}
                        onChange={() => onToggleSelect(segment.id)}
                      />
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-9 h-9 rounded-full grid place-items-center text-base text-white shrink-0 ${iconBg}`}>
                          <Icon />
                        </span>
                        <div>
                          <strong className="block text-[12.5px] font-bold text-[#191b23]">
                            {segment.name}
                          </strong>
                          <small className="block text-[11px] text-[#667085] mt-[1px]">
                            {segment.description || "Audience group"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <span
                        className={`inline-flex items-center h-[22px] px-2.5 rounded-full text-[10.5px] font-extrabold ${
                          isTypeCustom
                            ? "bg-[#e3f8e8] text-[#14a447]"
                            : "bg-[#e7efff] text-[#0b63e8]"
                        }`}
                      >
                        {segment.type || "Custom"}
                      </span>
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <div className="flex flex-col justify-center leading-[1.25]">
                        <strong className="text-[12.5px] font-medium text-[#191b23] block">
                          {typeof segment.customers === "number" ? segment.customers.toLocaleString("en-IN") : (segment.customers || 0)}
                        </strong>
                        <small className="text-[11px] text-[#424753] font-medium block mt-[1px]">
                          {segment.share || "—"}
                        </small>
                      </div>
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <div className="flex flex-col justify-center leading-[1.25]">
                        <strong className="text-[12.5px] font-medium text-[#191b23] block">
                          {segment.createdOn || "—"}
                        </strong>
                        <small className="text-[11px] text-[#424753] font-medium block mt-[1px]">
                          {segment.createdTime || ""}
                        </small>
                      </div>
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <div className="flex flex-col justify-center leading-[1.25]">
                        <strong className="text-[12.5px] font-medium text-[#191b23] block">
                          {segment.updatedOn || "—"}
                        </strong>
                        <small className="text-[11px] text-[#424753] font-medium block mt-[1px]">
                          {segment.updatedTime || ""}
                        </small>
                      </div>
                    </td>
                    <td className="h-[60px] px-[18px] whitespace-nowrap align-middle">
                      <span
                        className={`inline-flex items-center h-[22px] px-2.5 rounded-full text-[10.5px] font-extrabold ${
                          isActive
                            ? "bg-[#e3f8e8] text-[#14a447]"
                            : "bg-[#ffe8e9] text-[#e53945]"
                        }`}
                      >
                        {segment.status || "Active"}
                      </span>
                    </td>
                    <td className="w-[130px] px-3.5 text-center align-middle">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          title="View Details"
                          className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-[15px] cursor-pointer transition-all duration-200 ${
                            isSelected
                              ? "bg-[#0056c3] border-[#0056c3] text-white hover:bg-[#004bb0]"
                              : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          }`}
                          onClick={() => onView(segment)}
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          title="Edit Segment"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-200 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onEdit(segment)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          title="Delete Segment"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-200 hover:bg-[#ffe8eb] hover:border-[#D32F2F] hover:text-[#D32F2F]"
                          onClick={() => onDelete(segment)}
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

      {loading ? (
        <div className="min-[981px]:hidden flex flex-col gap-2.5 p-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 bg-white rounded-xl border border-[#ededf8] flex flex-col gap-2.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg skeleton-shimmer shrink-0" />
                <div className="flex-1">
                  <div className="h-4 skeleton-shimmer rounded w-3/4 mb-1.5" />
                  <div className="h-3 skeleton-shimmer rounded w-1/3" />
                </div>
              </div>
              <div className="h-3 skeleton-shimmer rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <MobileTableCards
          items={paginatedSegments}
          renderItem={(segment) => (
            <MobileTableCard
              key={segment.id}
              title={segment.name}
              badge={segment.status || "Active"}
              badgeStatus={segment.status || "Active"}
              meta={[
                { label: "Type", value: segment.type || "Custom" },
                {
                  label: "Audience",
                  value: `${typeof segment.customers === "number" ? segment.customers.toLocaleString("en-IN") : (segment.customers || 0)} (${segment.share || "—"})`,
                },
                { label: "Created", value: `${segment.createdOn || "—"} ${segment.createdTime || ""}`.trim() },
                { label: "Updated", value: `${segment.updatedOn || "—"} ${segment.updatedTime || ""}`.trim() },
              ]}
              actionLabel="View Segment Details"
              onAction={() => onView(segment)}
            />
          )}
        />
      )}

      <div className="flex items-center justify-between p-[12px_16px] border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-[650px]:flex-col max-[650px]:items-center max-[650px]:justify-center max-[650px]:gap-2.5 max-[650px]:p-[14px_12px] max-[650px]:h-auto max-[650px]:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085] text-xs">
            Showing {segments.length === 0 ? 0 : startIndex + 1} to {endIndex} of {displayTotal} segments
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

        {totalPages > 0 && (
          <AdminPagination
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="max-[650px]:justify-center max-[650px]:w-full"
          />
        )}
      </div>
    </>
  );
}
