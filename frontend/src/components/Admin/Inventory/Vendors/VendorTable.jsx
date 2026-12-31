import React, { useState, useEffect } from "react";
import { FiEye, FiEdit2, FiTrash2, FiTruck } from "react-icons/fi";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import AdminPagination from "../../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../../Universal/MobileTableCards";

const StatusPill = ({ status }) => {
  if (!status) return null;
  const s = String(status).toUpperCase();
  const isActive = s === "ACTIVE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
        isActive ? "bg-[#ddf7e4] text-[#159a43]" : "bg-[#ffe2df] text-[#b12626]"
      }`}
    >
      <i className="w-1.5 h-1.5 rounded-full bg-current" />
      {s}
    </span>
  );
};

export default function VendorTable({
  vendors = [],
  loading = false,
  selected = [],
  allSelected = false,
  onToggleSelectAll,
  onToggle = () => {},
  onViewDetails,
  onEdit,
  onDelete,
  onStatusToggle,
  totalCount,
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalCount !== undefined ? totalCount : vendors.length;
  const totalPages = Math.max(1, Math.ceil(vendors.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, vendors.length);
  const paginatedVendors = vendors.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [vendors.length, totalPages, currentPage]);

  return (
    <div>
      <div className="w-full overflow-x-auto max-[980px]:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[1080px]">
          <thead className="bg-[#f3f3fe]">
            <tr className="h-11">
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-center border-b border-[#ededf8] rounded-tl-[10px] px-3.5 align-middle">
                <AnimatedCheckbox
                  checked={
                    allSelected ||
                    (paginatedVendors.length > 0 &&
                      paginatedVendors.every((x) => selected.includes(x.id)))
                  }
                  onChange={(e) => {
                    if (onToggleSelectAll) {
                      onToggleSelectAll(e.target.checked);
                    }
                  }}
                />
              </th>
              <th className="w-14 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                S.No
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Vendor
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Vendor Code
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Contact Person
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Email / Phone
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Payment Terms
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                GSTIN
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Status
              </th>
              <th className="w-[155px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap rounded-tr-[10px] align-middle">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-3.5 text-center">
                    <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="px-3.5 text-center">
                    <div className="h-4 w-6 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[38px] h-[38px] skeleton-shimmer rounded-lg shrink-0" />
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-32" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-20" /></td>
                  <td className="px-3.5 text-center">
                    <div className="w-20 h-8 skeleton-shimmer rounded-lg mx-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedVendors.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-xs font-semibold text-[#667085]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiTruck size={28} className="text-[#a0aec0]" />
                    <span>No vendors found. Click "+ Add Vendor" to register a supplier.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedVendors.map((vendor, index) => {
                const sNo = String(startIndex + index + 1).padStart(2, "0");
                const code = vendor.vendorCode || `VND-${String(vendor.id).padStart(3, "0")}`;
                const location = [vendor.city, vendor.state].filter(Boolean).join(", ");
                return (
                  <tr
                    key={vendor.id}
                    className="h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe]"
                  >
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] text-center align-middle bg-inherit">
                      <AnimatedCheckbox
                        checked={selected.includes(vendor.id)}
                        onChange={() => onToggle(vendor.id)}
                      />
                    </td>
                    <td className="w-14 px-3.5 text-center text-[12.5px] font-semibold text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      {sNo}
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center gap-2.5">
                        <div className="w-[38px] h-[38px] rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 border border-[#c2c6d5]">
                          <FiTruck size={18} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <strong className="block text-[13px] font-semibold text-[#191b23] leading-tight">
                            {vendor.name}
                          </strong>
                          {location && (
                            <small className="block text-[11px] font-medium text-[#667085] mt-0.5 leading-tight">
                              {location}
                            </small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-mono font-extrabold text-[#0056c3]">{code}</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-medium text-[#424753]">{vendor.contactPerson || "—"}</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex flex-col leading-tight">
                        <span className="text-xs font-semibold text-[#11131b]">{vendor.email || "—"}</span>
                        {vendor.phone && (
                          <span className="text-[11px] text-[#64748b] mt-0.5">{vendor.phone}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">
                        {(vendor.paymentTerms || "NET 30").replace("_", " ")}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-mono text-[#424753]">{vendor.gstNumber || "—"}</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <button
                        type="button"
                        onClick={() =>
                          onStatusToggle &&
                          onStatusToggle(
                            vendor.id,
                            vendor.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
                          )
                        }
                        title="Click to toggle status"
                        className="cursor-pointer border-0 bg-transparent p-0"
                      >
                        <StatusPill status={vendor.status} />
                      </button>
                    </td>
                    <td className="w-[155px] px-3.5 text-center border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onViewDetails(vendor)}
                          title="View Vendor Details"
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onEdit(vendor)}
                          title="Edit Vendor"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-red-200 bg-white text-red-600 grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-red-50 hover:border-red-300"
                          onClick={() => onDelete(vendor)}
                          title="Delete Vendor"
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

      {/* Mobile Card Layout */}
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
          items={paginatedVendors}
          renderItem={(vendor, i) => (
            <MobileTableCard
              key={vendor.id}
              avatar={
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="grid place-items-center cursor-pointer"
                >
                  <AnimatedCheckbox
                    checked={selected.includes(vendor.id)}
                    onChange={() => onToggle(vendor.id)}
                  />
                </div>
              }
              title={vendor.name}
              badge={vendor.status}
              badgeStatus={vendor.status}
              meta={[
                { label: "S.No", value: `#${String(startIndex + i + 1).padStart(2, "0")}` },
                { label: "Code", value: vendor.vendorCode || `VND-${vendor.id}` },
                { label: "Contact", value: vendor.contactPerson || "—" },
                { label: "Email", value: vendor.email || "—" },
                { label: "Phone", value: vendor.phone || "—" },
                { label: "Terms", value: (vendor.paymentTerms || "NET 30").replace("_", " ") },
                { label: "GSTIN", value: vendor.gstNumber || "—" },
              ]}
              actionLabel="View Vendor Details"
              onAction={() => onViewDetails(vendor)}
            />
          )}
        />
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between p-3.5 border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {vendors.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} vendors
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
    </div>
  );
}
