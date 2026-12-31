import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { FiEdit2, FiEye, FiMoreVertical } from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import { avatars, RolePill, StatusPill } from "./AdminUsersShared";
import RowMenu from "./RowMenu";

export default function AdminUsersTable({
  users = [],
  totalCount,
  selectedId,
  selectedRowIds = [],
  loading = false,
  rowMenuOpenId,
  onToggleSelectRow,
  onToggleSelectAll,
  onToggleSelectUser,
  onEditUser,
  onToggleStatus,
  onResendInvitation,
  onToggleRowMenu,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [users.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, users.length);
  const displayedUsers = users.slice(startIndex, endIndex);
  const displayTotal = totalCount !== undefined ? totalCount : users.length;
  return (
    <>
      {/* Desktop Table */}
      <div className="w-full overflow-x-auto min-h-[320px] max-md:hidden relative z-20">
        <table className="w-full min-w-[820px] border-collapse border-spacing-0">
          <thead>
            <tr className="h-11">
              <th className="w-12 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] pl-[18px] pr-2 whitespace-nowrap align-middle rounded-tl-[10px]">
                <AnimatedCheckbox
                  checked={users.length > 0 && selectedRowIds.length === users.length}
                  onChange={onToggleSelectAll}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                User
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Role
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Status
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Last Login
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
                Joined On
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
                      <div className="skeleton-shimmer w-[34px] h-[34px] rounded-full shrink-0" />
                      <div className="flex-1">
                        <div className="skeleton-shimmer w-[100px] h-3.5 rounded mb-1" />
                        <div className="skeleton-shimmer w-[130px] h-3 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[75px] h-5 rounded-full" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[60px] h-5 rounded-full" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[75px] h-3.5 rounded mb-1" />
                    <div className="skeleton-shimmer w-[50px] h-3 rounded" />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="skeleton-shimmer w-[75px] h-3.5 rounded mb-1" />
                    <div className="skeleton-shimmer w-[50px] h-3 rounded" />
                  </td>
                  <td className="w-[130px] px-3.5 text-center align-middle">
                    <div className="skeleton-shimmer w-11 h-6 rounded-md mx-auto" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-16 text-center text-[#667085] bg-white border-b border-[#ededf8]"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg font-bold">
                      👥
                    </span>
                    <strong className="text-sm font-bold text-[#191b23]">
                      No users found
                    </strong>
                    <p className="text-xs text-[#667085] m-0 max-w-sm">
                      No admin users match the selected filters or search keyword.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              displayedUsers.map((u, index) => {
                const isDropUp = displayedUsers.length <= 2 || index >= displayedUsers.length - 2;
                return (
                  <tr
                    key={u.id}
                    className={`h-[60px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#faf8ff] ${
                      selectedId === u.id ? "bg-[#f0f5ff] hover:bg-[#f0f5ff]" : ""
                    }`}
                    style={{
                      position: "relative",
                      zIndex: rowMenuOpenId === u.id ? 100 : 1,
                    }}
                  >
                  <td
                    className="w-12 pl-[18px] pr-2 text-center align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AnimatedCheckbox
                      checked={selectedRowIds.includes(u.id)}
                      onChange={(e) => onToggleSelectRow(u.id, e.target.checked)}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="flex items-center gap-2.5 cursor-pointer"
                      onClick={() => onToggleSelectUser(u)}
                    >
                      <div className="w-[34px] h-[34px] rounded-full overflow-hidden bg-[#f5f6f9] border border-[#c2c6d5] shrink-0 grid place-items-center text-xs font-extrabold text-[#0056c3]">
                        {avatars[u.avatar] || "US"}
                      </div>
                      <div>
                        <strong className="block text-[13px] font-medium text-[#191b23]">
                          {u.name}
                        </strong>
                        <span className="block mt-px text-[11px] font-medium text-[#424753]">
                          {u.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <RolePill role={u.role} />
                  </td>
                  <td className="px-[18px] align-middle">
                    <StatusPill status={u.status} />
                  </td>
                  <td className="px-[18px] align-middle">
                    <strong className="block text-[12.5px] font-medium text-[#191b23]">
                      {u.lastLoginDate}
                    </strong>
                    <div className="text-[11px] text-[#424753] font-medium mt-0.5">
                      {u.lastLoginTime}
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <strong className="block text-[12.5px] font-medium text-[#191b23]">
                      {u.joinedDate}
                    </strong>
                    <div className="text-[11px] text-[#424753] font-medium mt-0.5">
                      {u.joinedTime}
                    </div>
                  </td>
                  <td className="w-[130px] px-3.5 text-center align-middle">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        className={`w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] ${
                          selectedId === u.id
                            ? "!bg-[#0056c3] !text-white !border-[#0056c3]"
                            : ""
                        }`}
                        title={selectedId === u.id ? "Hide Details" : "View Details"}
                        onClick={() => onToggleSelectUser(u)}
                      >
                        <FiEye />
                      </button>
                      <button
                        type="button"
                        className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        title="Edit User"
                        onClick={() => onEditUser(u)}
                      >
                        <FiEdit2 />
                      </button>
                      <div className="relative" style={{ position: "relative", zIndex: rowMenuOpenId === u.id ? 101 : 1 }}>
                        <button
                          type="button"
                          className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-[15px] cursor-pointer transition-all duration-180 ${
                            rowMenuOpenId === u.id
                              ? "!border-[#0056c3] !bg-[#f3f3fe] !text-[#0056c3]"
                              : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          }`}
                          title="More Actions"
                          onClick={() => onToggleRowMenu(u.id)}
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {rowMenuOpenId === u.id && (
                            <RowMenu
                              user={u}
                              dropUp={isDropUp}
                              onSelect={onToggleSelectUser}
                              onEdit={onEditUser}
                              onToggleStatus={onToggleStatus}
                              onResend={onResendInvitation}
                              onClose={() => onToggleRowMenu(null)}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </td>
                </tr>
                );
              })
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
      ) : users.length === 0 ? (
        <div className="py-12 text-center text-[#667085] bg-white rounded-xl border border-[#dfe4ef] my-3 md:hidden">
          <div className="flex flex-col items-center justify-center gap-1.5 p-4">
            <span className="w-9 h-9 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-base font-bold">
              👥
            </span>
            <strong className="text-sm font-bold text-[#191b23]">No users found</strong>
            <p className="text-xs text-[#667085] m-0">No admin users match the filter criteria.</p>
          </div>
        </div>
      ) : (
        <MobileTableCards
          items={displayedUsers}
          renderItem={(u) => (
            <MobileTableCard
              key={u.id}
              title={u.name}
              subtitle={u.email}
              badge={<StatusPill status={u.status} />}
              meta={[
                { label: "Role", value: u.role },
                { label: "User ID", value: u.id },
                { label: "Last Login", value: `${u.lastLoginDate} ${u.lastLoginTime}` },
                { label: "Joined", value: `${u.joinedDate} ${u.joinedTime}` },
              ]}
              actions={
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    className="h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer text-[#191b23] transition-colors hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                    onClick={() => onToggleSelectUser(u)}
                  >
                    <FiEye /> {selectedId === u.id ? "Hide Details" : "View Details"}
                  </button>
                  <button
                    type="button"
                    className="h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer text-[#191b23] transition-colors hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                    onClick={() => onEditUser(u)}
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
      <div className="relative z-10 flex items-center justify-between p-3.5 px-4 border-t border-[#ededf8] text-xs font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {users.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} users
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
