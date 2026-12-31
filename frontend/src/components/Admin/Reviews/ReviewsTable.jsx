import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { FiEye, FiMoreVertical, FiMessageSquare, FiImage } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, {
  MobileTableCard,
} from "../Universal/MobileTableCards";
import RatingStars from "./RatingStars";
import StatusPill from "./StatusPill";
import ResponsePill from "./ResponsePill";
import RowMenu from "./RowMenu";
import { productImages } from "./ReviewsShared";

const avatarToneClasses = {
  blue: "bg-[#e3edff] text-[#0056c3]",
  indigo: "bg-[#e9efff] text-[#365ba0]",
  gold: "bg-[#fff0d7] text-[#d77a00]",
  cyan: "bg-[#e8f7fa] text-[#426d7b]",
  orange: "bg-[#ffdbce] text-[#fd661d]",
  red: "bg-[#ffe8eb] text-[#d32f2f]",
};

// Number of customer photos attached to a review
function getPhotoCount(r) {
  if (Array.isArray(r.images) && r.images.length > 0) return r.images.length;
  return r.imageUrl ? 1 : 0;
}

export default function ReviewsTable({
  loading = false,
  filtered = [],
  drawer,
  setDrawer,
  rowMenuOpenId,
  setRowMenuOpenId,
  onApprove,
  onFlag,
  onReject,
  onReply,
  onDelete,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [filtered.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filtered.length);
  const displayedReviews = filtered.slice(startIndex, endIndex);

  return (
    <>
      {/* Desktop Table View */}
      <div
        className="w-full overflow-x-auto max-md:hidden relative z-10"
        style={{ minHeight: displayedReviews.length <= 2 ? "320px" : undefined }}
      >
        <table className="w-full min-w-[960px] border-collapse border-spacing-0">
          <thead>
            <tr className="h-11">
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Reviewer
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Product
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Rating
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Review Title
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Submitted Date
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Status
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Response
              </th>
              <th className="w-[110px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap align-middle">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton-shimmer w-[34px] h-[34px] rounded-full shrink-0" />
                      <div className="flex flex-col gap-1">
                        <div className="skeleton-shimmer w-[90px] h-3.5 rounded" />
                        <div className="skeleton-shimmer w-[120px] h-3 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[110px] h-3.5 rounded" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[75px] h-3.5 rounded" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[120px] h-3.5 rounded" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[85px] h-3.5 rounded" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[60px] h-5 rounded-full" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[55px] h-[18px] rounded-full" />
                  </td>
                  <td className="px-4 text-center">
                    <div className="skeleton-shimmer w-[45px] h-6 rounded-md mx-auto" />
                  </td>
                </tr>
              ))
            ) : displayedReviews.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-center py-9 px-4 text-[#424753] text-[13px] font-semibold"
                >
                  No customer reviews found matching the filter criteria.
                </td>
              </tr>
            ) : (
              displayedReviews.map((r, index) => {
                const isDropUp =
                  displayedReviews.length > 2 &&
                  index >= displayedReviews.length - 2;
                const photoCount = getPhotoCount(r);
                return (
                  <tr
                    key={r.id}
                    className={`h-[62px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] transition-colors duration-160 hover:bg-[#fafbfe] ${
                      drawer?.id === r.id ? "!bg-[#f0f5ff]" : ""
                    }`}
                    style={{
                      position: "relative",
                      zIndex: rowMenuOpenId === r.id ? 80 : 1,
                    }}
                  >
                  <td className="px-4 whitespace-nowrap align-middle">
                    <div className="flex items-center gap-2.5 h-full">
                      <span
                        className={`w-[34px] h-[34px] rounded-full grid place-items-center text-[11px] font-extrabold shrink-0 ${
                          avatarToneClasses[r.avatarTone] || "bg-[#e3edff] text-[#0056c3]"
                        }`}
                      >
                        {r.initials || (r.reviewer ? r.reviewer.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() : "U")}
                      </span>
                      <div className="flex flex-col justify-center leading-[1.25]">
                        <strong className="block text-[13px] font-medium text-[#191b23] leading-tight">
                          {r.reviewer}
                        </strong>
                        <span className="block text-[11px] text-[#424753] font-medium leading-tight mt-0.5">
                          {r.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <div className="flex items-center gap-2.5 h-full">
                      <div className="w-9 h-[38px] rounded-[6px] overflow-hidden border border-[#c2c6d5] bg-[#f6f7fa] shrink-0 grid place-items-center">
                        {r.productImage && productImages[r.productImage] ? (
                          <img
                            src={productImages[r.productImage]}
                            alt=""
                            className="w-full h-full object-contain"
                          />
                        ) : r.productImage && r.productImage.startsWith("http") ? (
                          <img
                            src={r.productImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[#a0aec0] text-[10px] font-bold">PROD</span>
                        )}
                      </div>
                      <div className="flex flex-col justify-center leading-[1.25]">
                        <strong className="block text-[13px] font-medium text-[#191b23] leading-tight">
                          {r.product}
                        </strong>
                        <span className="block text-[11px] text-[#424753] font-medium leading-tight mt-0.5">
                          SKU: {r.sku}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <RatingStars rating={r.rating} />
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <div className="max-w-[220px]">
                      <div className="flex items-center gap-1.5">
                        <strong className="block text-[12.5px] font-medium text-[#191b23] truncate">
                          {r.title}
                        </strong>
                        {photoCount > 0 && (
                          <span
                            title={`${photoCount} customer ${photoCount === 1 ? "photo" : "photos"}`}
                            className="inline-flex items-center gap-0.5 shrink-0 px-1.5 py-0.5 rounded-md bg-[#f3f3fe] text-[#0056c3] text-[10px] font-extrabold"
                          >
                            <FiImage className="text-[11px]" />
                            {photoCount}
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-[#667085] font-medium truncate mt-0.5">
                        {r.text}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <strong className="block text-[12.5px] font-medium text-[#191b23]">
                      {r.submittedDate}
                    </strong>
                    <div className="text-[11px] text-[#424753] font-medium">
                      {r.submittedTime}
                    </div>
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <StatusPill status={r.status} />
                  </td>
                  <td className="px-4 whitespace-nowrap align-middle">
                    <ResponsePill response={r.response} />
                  </td>
                  <td
                    className="px-4 whitespace-nowrap align-middle text-center"
                    style={{
                      position: "relative",
                      zIndex: rowMenuOpenId === r.id ? 90 : 1,
                    }}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        title="View Details"
                        className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-[15px] cursor-pointer transition-all duration-180 ${
                          drawer?.id === r.id
                            ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                            : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                        onClick={() =>
                          setDrawer((curr) => (curr?.id === r.id ? null : r))
                        }
                      >
                        <FiEye />
                      </button>
                      <div
                        className="relative"
                        style={{
                          position: "relative",
                          zIndex: rowMenuOpenId === r.id ? 100 : 1,
                        }}
                      >
                        <button
                          type="button"
                          title="More Actions"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() =>
                            setRowMenuOpenId((curr) =>
                              curr === r.id ? null : r.id
                            )
                          }
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {rowMenuOpenId === r.id && (
                            <>
                              <div
                                className="fixed inset-0 z-[9998]"
                                onClick={() => setRowMenuOpenId(null)}
                              />
                              <RowMenu
                                review={r}
                                dropUp={isDropUp}
                                onView={setDrawer}
                                onApprove={onApprove}
                                onFlag={onFlag}
                                onReject={onReject}
                                onReply={onReply}
                                onDelete={onDelete}
                                onClose={() => setRowMenuOpenId(null)}
                              />
                            </>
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
        <div className="flex flex-col gap-3 py-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-white rounded-lg border border-[#dfe4ef]"
            >
              <div className="flex justify-between mb-2">
                <div className="skeleton-shimmer w-28 h-4 rounded" />
                <div className="skeleton-shimmer w-16 h-4 rounded-full" />
              </div>
              <div className="skeleton-shimmer w-3/5 h-3 rounded mb-1.5" />
              <div className="skeleton-shimmer w-2/5 h-3 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <MobileTableCards
          items={displayedReviews}
          renderItem={(r) => (
            <MobileTableCard
              key={r.id}
              title={r.reviewer}
              subtitle={r.email}
              badge={<StatusPill status={r.status} />}
              meta={[
                { label: "Product", value: `${r.product} (${r.sku})` },
                {
                  label: "Rating",
                  value: `${r.rating} ★ · ${r.title}`,
                },
                {
                  label: "Date",
                  value: `${r.submittedDate} · ${r.submittedTime}`,
                },
                ...(getPhotoCount(r) > 0
                  ? [
                      {
                        label: "Photos",
                        value: `${getPhotoCount(r)} customer ${
                          getPhotoCount(r) === 1 ? "photo" : "photos"
                        }`,
                      },
                    ]
                  : []),
                { label: "Response", value: r.response },
              ]}
              actions={
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    className="mobile-table-card-action-btn"
                    onClick={() =>
                      setDrawer((curr) => (curr?.id === r.id ? null : r))
                    }
                  >
                    <FiEye /> View Details
                  </button>
                  <button
                    type="button"
                    className="mobile-table-card-action-btn"
                    onClick={() => onReply(r)}
                  >
                    <FiMessageSquare /> Reply
                  </button>
                </div>
              }
            />
          )}
        />
      )}

      {/* Table Pagination Footer */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-white text-xs text-[#737785] font-semibold flex-wrap gap-3 relative z-0">
        <div className="flex items-center gap-3">
          <span>
            Showing {filtered.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filtered.length} reviews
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

        <AdminPagination
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </>
  );
}