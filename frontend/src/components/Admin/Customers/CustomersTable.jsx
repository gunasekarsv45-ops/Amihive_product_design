import React, { useState, useEffect } from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import { FiEye, FiTrash2 } from "react-icons/fi";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";

// Legacy export retained for backwards compatibility
export const customersTableCss = "";

const getSegmentBadgeStyle = (segment) => {
  switch (segment?.toLowerCase()) {
    case "vip":
      return "bg-[#eee5ff] text-[#7649e9]";
    case "repeat":
      return "bg-[#fff0df] text-[#f07413]";
    case "new":
      return "bg-[#e4efff] text-[#1670e8]";
    case "inactive":
      return "bg-[#ffe8e9] text-[#e53945]";
    default:
      return "bg-[#ededf8] text-[#191b23]";
  }
};

export default function CustomersTable({
  customers = [],
  loading = false,
  selected = [],
  activeCustomerId = null,
  totalCount,
  onToggleSelect = () => {},
  onSelectAll = () => {},
  onView = () => {},
  onDelete = () => {},
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalCount !== undefined ? totalCount : customers.length;
  const totalPages = Math.max(1, Math.ceil(customers.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, customers.length);
  const paginatedCustomers = customers.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [customers.length, totalPages, currentPage]);

  return (
    <>
      
      <div className="w-full overflow-x-auto max-md:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[840px]">
          <thead>
            <tr className="h-11 bg-[#f3f3fe]">
              <th className="w-11 pl-4 pr-2 text-center h-11 border-b border-[#ededf8] box-border align-middle">
                <AnimatedCheckbox
                  checked={customers.length > 0 && selected.length === customers.length}
                  onChange={(e) => onSelectAll(e.target.checked)}
                />
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Customer
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Email
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Phone
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Segment
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Orders
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Total Spent
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Last Order
              </th>
              <th className="h-11 border-b border-[#ededf8] text-[#191b23] text-left text-xs font-extrabold uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle box-border">
                Status
              </th>
              <th className="w-[120px] px-3.5 text-center h-11 border-b border-[#ededf8] text-[#191b23] text-xs font-extrabold uppercase tracking-[0.04em] box-border align-middle">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[60px] border-b border-[#ededf8]">
                  <td className="w-12 pl-[18px] pr-2 text-center h-[60px] border-b border-[#ededf8] box-border align-middle">
                    <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] px-[18px] whitespace-nowrap align-middle box-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[34px] h-[34px] skeleton-shimmer rounded-full shrink-0" />
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-32" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-[18px]"><div className="h-5 skeleton-shimmer rounded-full w-20" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-12" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-[18px]"><div className="h-5 skeleton-shimmer rounded-full w-16" /></td>
                  <td className="px-[18px]"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-[18px] text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-7 h-7 skeleton-shimmer rounded-lg" />
                      <div className="w-7 h-7 skeleton-shimmer rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : paginatedCustomers.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-[#667085]">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <p className="text-sm font-semibold text-[#191b23]">No customer records available.</p>
                    <p className="text-xs text-[#737785]">Try adjusting your search criteria or filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedCustomers.map((c) => (
                <tr
                  key={c.id}
                  className={`transition-colors duration-200 ${
                    activeCustomerId === c.id ? "bg-[#f0f5ff]" : "hover:bg-[#faf8ff]"
                  }`}
                >
                  <td className="w-12 pl-[18px] pr-2 text-center h-[60px] border-b border-[#ededf8] box-border align-middle">
                    <AnimatedCheckbox
                      checked={selected.includes(c.id)}
                      onChange={() => onToggleSelect(c.id)}
                    />
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] px-[18px] whitespace-nowrap align-middle box-border">
                    <div className="flex items-center gap-2.5">
                      <span className="w-[34px] h-[34px] rounded-full grid place-items-center text-[11px] font-extrabold text-white bg-[#004094] shrink-0">
                        {(c.name || "CU").split(" ").map((x) => x[0]).join("").slice(0, 2)}
                      </span>
                      <div>
                        <strong className="block text-[13px] text-[#191b23] font-medium">
                          {c.name}
                        </strong>
                        <small className="block text-[11px] text-[#191b23] font-medium mt-[1px]">
                          Joined {c.joined || "—"}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle box-border">
                    {c.email || "—"}
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle box-border">
                    {c.phone || "—"}
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] px-[18px] whitespace-nowrap align-middle box-border">
                    <span
                      className={`inline-flex items-center justify-center h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${getSegmentBadgeStyle(
                        c.segment
                      )}`}
                    >
                      {c.segment || "Standard"}
                    </span>
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle box-border">
                    <strong className="text-[#191b23] font-medium text-[13px]">{c.orders ?? 0}</strong>
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle box-border">
                    <strong className="text-[#191b23] font-medium text-[13px]">
                      ₹{typeof c.spent === "number" ? c.spent.toLocaleString("en-IN") : (c.spent ?? 0)}
                    </strong>
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle box-border">
                    {c.last || c.joined || "—"}
                  </td>
                  <td className="h-[60px] border-b border-[#ededf8] px-[18px] whitespace-nowrap align-middle box-border">
                    <span
                      className={`inline-flex items-center justify-center h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                        c.status === "Active"
                          ? "bg-[#ddf7e4] text-[#159a43]"
                          : "bg-[#ffe8e9] text-[#e53945]"
                      }`}
                    >
                      {c.status || "Active"}
                    </span>
                  </td>
                  <td className="w-[130px] px-3.5 text-center h-[60px] border-b border-[#ededf8] whitespace-nowrap align-middle box-border">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(c)}
                        title="View customer"
                        className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-[16px] cursor-pointer transition-all duration-200 ${
                          activeCustomerId === c.id
                            ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                            : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                      >
                        <FiEye />
                      </button>
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(c)}
                          title="Delete customer"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[16px] cursor-pointer hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#e5484d] transition-all duration-200"
                        >
                          <FiTrash2 />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="hidden max-md:block">
        {loading ? (
          <div className="flex flex-col gap-2.5 p-3">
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
            items={paginatedCustomers}
            renderItem={(c) => (
              <MobileTableCard
                key={c.id}
                title={c.id ? `#${String(c.id).replace(/^#/, "")}` : "Customer"}
                badge={c.segment || "Standard"}
                badgeStatus={c.segment || "Standard"}
                meta={[
                  { label: "Customer", value: c.name || "—" },
                  {
                    label: "Total",
                    value: `₹${
                      typeof c.spent === "number" ? c.spent.toLocaleString("en-IN") : (c.spent ?? 0)
                    }`,
                  },
                  { label: "Orders", value: c.orders ?? 0 },
                  { label: "Status", value: c.status || "Active" },
                  { label: "Date", value: c.joined || "—" },
                ]}
                actionLabel="View Customer"
                onAction={() => onView(c)}
              />
            )}
          />
        )}
      </div>

      <div className="flex items-center justify-between p-[12px_16px] border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-[650px]:flex-col max-[650px]:gap-3 max-[650px]:items-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {customers.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} customers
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
            className="max-[650px]:w-full max-[650px]:justify-center"
          />
        )}
      </div>
    </>
  );
}
