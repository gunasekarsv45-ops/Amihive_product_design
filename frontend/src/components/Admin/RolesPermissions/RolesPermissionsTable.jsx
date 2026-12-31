import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { FiEdit2, FiEye, FiMoreVertical, FiShield } from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import { RoleIcon, StatusPill, TypePill } from "./RolesPermissionsShared";
import RowMenu from "./RowMenu";

export default function RolesPermissionsTable({
  roles = [],
  totalCount,
  selectedId,
  selectedRowIds = [],
  loading = false,
  rowMenuOpenId,
  onToggleSelectRow,
  onToggleSelectAll,
  onToggleSelectRole,
  onEditRole,
  onDuplicateRole,
  onToggleStatus,
  onDeleteRole,
  onToggleRowMenu,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(roles.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [roles.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, roles.length);
  const displayedRoles = roles.slice(startIndex, endIndex);
  const displayTotal = totalCount !== undefined ? totalCount : roles.length;
  const hasRoles = roles && roles.length > 0;

  return (
    <>
      {/* Desktop Table */}
      <div className="w-full overflow-x-auto max-md:hidden">
        <table className="w-full min-w-[820px] border-collapse border-spacing-0">
          <thead>
            <tr className="h-11">
              <th className="w-12 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] pl-[18px] pr-2 whitespace-nowrap align-middle rounded-tl-[10px]">
                <AnimatedCheckbox
                  checked={hasRoles && selectedRowIds.length === roles.length}
                  onChange={onToggleSelectAll}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Role Name
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Type
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Users
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Description
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Status
              </th>
              <th className="w-[130px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle rounded-tr-[10px]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: pageSize || 6 }).map((_, i) => (
                <tr key={i} className="h-[60px] border-b border-[#ededf8]">
                  <td className="w-12 pl-[18px] pr-2 text-center align-middle">
                    <div className="skeleton-shimmer w-4 h-4 rounded" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton-shimmer w-[34px] h-[34px] rounded-lg shrink-0" />
                      <div className="flex-1">
                        <div className="skeleton-shimmer w-[100px] h-3.5 rounded mb-1" />
                        <div className="skeleton-shimmer w-[130px] h-3 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[65px] h-5 rounded-full" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[30px] h-4 rounded" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[150px] h-3.5 rounded" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[60px] h-5 rounded-full" />
                  </td>
                  <td className="w-[130px] px-3.5 text-center align-middle">
                    <div className="skeleton-shimmer w-11 h-6 rounded-md mx-auto" />
                  </td>
                </tr>
              ))
            ) : !hasRoles ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-16 text-center text-[#667085] bg-white border-b border-[#ededf8]"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg font-bold">
                      <FiShield size={20} />
                    </span>
                    <strong className="text-sm font-bold text-[#191b23]">
                      No roles found
                    </strong>
                    <p className="text-xs text-[#667085] m-0 max-w-sm">
                      No administrative roles match the selected filters or search keyword.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              displayedRoles.map((r) => (
                <tr
                  key={r.id}
                  className={`h-[60px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#faf8ff] ${
                    selectedId === r.id ? "bg-[#f0f5ff] hover:bg-[#f0f5ff]" : ""
                  }`}
                >
                  <td
                    className="w-12 pl-[18px] pr-2 text-center align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AnimatedCheckbox
                      checked={selectedRowIds.includes(r.id)}
                      onChange={(e) => onToggleSelectRow(r.id, e.target.checked)}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="flex items-center gap-2.5 cursor-pointer"
                      onClick={() => onToggleSelectRole(r)}
                    >
                      <RoleIcon role={r} />
                      <div>
                        <strong className="block text-[13px] font-medium text-[#191b23]">
                          {r.name}
                        </strong>
                        <span className="block mt-px text-[11px] font-medium text-[#424753]">
                          {r.subtitle}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <TypePill type={r.type} />
                  </td>
                  <td className="px-[18px] align-middle">
                    <strong className="text-[12.5px] font-medium text-[#191b23]">{r.users}</strong>
                  </td>
                  <td className="px-[18px] align-middle text-[12.5px] font-medium text-[#424753] max-w-[280px] truncate">
                    {r.description}
                  </td>
                  <td className="px-[18px] align-middle">
                    <StatusPill status={r.status} />
                  </td>
                  <td className="w-[130px] px-3.5 text-center align-middle">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        className={`w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] ${
                          selectedId === r.id
                            ? "!bg-[#0056c3] !text-white !border-[#0056c3]"
                            : ""
                        }`}
                        title={selectedId === r.id ? "Hide Details" : "View Details"}
                        onClick={() => onToggleSelectRole(r)}
                      >
                        <FiEye />
                      </button>
                      <button
                        type="button"
                        className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        title="Edit Role"
                        onClick={() => onEditRole(r)}
                      >
                        <FiEdit2 />
                      </button>
                      <div className="relative">
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          title="More Actions"
                          onClick={() => onToggleRowMenu(r.id)}
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {rowMenuOpenId === r.id && (
                            <RowMenu
                              role={r}
                              onSelect={onToggleSelectRole}
                              onEdit={onEditRole}
                              onDuplicate={onDuplicateRole}
                              onToggleStatus={onToggleStatus}
                              onDelete={onDeleteRole}
                              onClose={() => onToggleRowMenu(null)}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Table Cards */}
      {loading ? (
        <div className="hidden max-md:flex max-md:flex-col max-md:gap-3 max-md:p-3">
          {Array.from({ length: pageSize || 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-white rounded-xl border border-[#dfe4ef]"
            >
              <div className="flex justify-between mb-2">
                <div className="skeleton-shimmer w-[110px] h-4 rounded" />
                <div className="skeleton-shimmer w-[60px] h-4.5 rounded-full" />
              </div>
              <div className="skeleton-shimmer w-[60%] h-3 rounded mb-1.5" />
              <div className="skeleton-shimmer w-[40%] h-3 rounded" />
            </div>
          ))}
        </div>
      ) : !hasRoles ? (
        <div className="py-12 text-center text-[#667085] bg-white rounded-xl border border-[#dfe4ef] my-3 md:hidden">
          <div className="flex flex-col items-center justify-center gap-1.5 p-4">
            <span className="w-9 h-9 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-base font-bold">
              <FiShield size={18} />
            </span>
            <strong className="text-xs font-bold text-[#191b23]">
              No roles found
            </strong>
          </div>
        </div>
      ) : (
        <MobileTableCards
          items={displayedRoles}
          renderItem={(r) => (
            <MobileTableCard
              key={r.id}
              title={r.name}
              subtitle={r.subtitle}
              badge={<StatusPill status={r.status} />}
              meta={[
                { label: "Role Type", value: r.type },
                { label: "Assigned Users", value: `${r.users} Staff Users` },
                { label: "Description", value: r.description },
                { label: "Role ID", value: r.id },
              ]}
              actions={
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    className="h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer text-[#191b23] transition-colors hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                    onClick={() => onToggleSelectRole(r)}
                  >
                    <FiEye /> {selectedId === r.id ? "Hide Details" : "View Details"}
                  </button>
                  <button
                    type="button"
                    className="h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer text-[#191b23] transition-colors hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                    onClick={() => onEditRole(r)}
                  >
                    <FiEdit2 /> Edit
                  </button>
                </div>
              }
            />
          )}
        />
      )}

      {/* Pagination Footer with "Per page: [ 6 v ]" */}
      <div className="flex items-center justify-between p-3.5 px-4 border-t border-[#ededf8] text-xs font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {roles.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} roles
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
          />
        )}
      </div>
    </>
  );
}
