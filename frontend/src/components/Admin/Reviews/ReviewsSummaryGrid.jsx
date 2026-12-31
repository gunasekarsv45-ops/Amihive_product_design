import React, { useMemo, useState, useEffect } from "react";
import { FiFlag, FiPieChart, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";
import RatingStars from "./RatingStars";
import {
  ratingBreakdown as defaultRatingBreakdown,
  recentFlagged as defaultRecentFlagged,
  sentiment as defaultSentiment,
} from "./ReviewsShared";

const ITEMS_PER_PAGE = 3;

export default function ReviewsSummaryGrid({
  loading = false,
  totalReviews = null,
  repliedCount = null,
  ratingBreakdown = defaultRatingBreakdown,
  recentFlagged = defaultRecentFlagged,
  sentiment = defaultSentiment,
  onOpenRatingModal,
  onOpenFlaggedModal,
  onOpenSentimentModal,
}) {
  const [flaggedPage, setFlaggedPage] = useState(1);
  const totalFlaggedPages = Math.max(1, Math.ceil(recentFlagged.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (flaggedPage > totalFlaggedPages) setFlaggedPage(1);
  }, [totalFlaggedPages, flaggedPage]);

  const paginatedFlagged = useMemo(() => {
    const start = (flaggedPage - 1) * ITEMS_PER_PAGE;
    return recentFlagged.slice(start, start + ITEMS_PER_PAGE);
  }, [recentFlagged, flaggedPage]);
  const computedTotalReviews = useMemo(() => {
    if (totalReviews != null) return Number(totalReviews).toLocaleString("en-IN");
    const sum = ratingBreakdown.reduce(
      (acc, item) => acc + (Number(item.rawCount ?? String(item.count).replace(/[^0-9]/g, "")) || 0),
      0
    );
    return sum.toLocaleString("en-IN");
  }, [totalReviews, ratingBreakdown]);

  const hasRatingData = useMemo(() => {
    return ratingBreakdown.some(
      (item) => (Number(item.rawCount ?? String(item.count).replace(/[^0-9]/g, "")) || 0) > 0
    );
  }, [ratingBreakdown]);

  const computedRepliedCount = useMemo(() => {
    if (repliedCount != null) return Number(repliedCount).toLocaleString("en-IN");
    return "0";
  }, [repliedCount]);

  return (
    <section className="grid grid-cols-3 max-[1200px]:grid-cols-1 gap-3.5 mb-4">
      {/* Card 1: Rating Breakdown */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Rating Breakdown</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity duration-180 hover:opacity-80 hover:underline"
            onClick={onOpenRatingModal}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="h-[240px] flex flex-col items-center justify-center gap-4 w-full">
            <div className="skeleton-shimmer w-[130px] h-[130px] rounded-full" />
            <div className="flex gap-3">
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
            </div>
          </div>
        ) : !hasRatingData ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b] flex-1">
            <FiPieChart size={28} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No rating distribution data available.</p>
          </div>
        ) : (
          <div
            className="cursor-pointer flex-1 flex"
            onClick={onOpenRatingModal}
          >
            <MasterPieChart
              centerTitle="TOTAL REVIEWS"
              centerValue={computedTotalReviews}
              data={ratingBreakdown.map((item) => ({
                label: item.label,
                count: item.count,
                percent: item.percent,
                color: item.color,
              }))}
              shape="circle"
              onItemClick={onOpenRatingModal}
            />
          </div>
        )}
      </section>

      {/* Card 2: Recent Flagged Reviews */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Recent Flagged Reviews</h3>
          <div className="flex items-center gap-2">
            {totalFlaggedPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFlaggedPage((p) => Math.max(1, p - 1))}
                  disabled={flaggedPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {flaggedPage}/{totalFlaggedPages}
                </span>
                <button
                  type="button"
                  onClick={() => setFlaggedPage((p) => Math.min(totalFlaggedPages, p + 1))}
                  disabled={flaggedPage >= totalFlaggedPages}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Next page"
                  aria-label="Next page"
                >
                  <FiChevronRight size={13} />
                </button>
              </div>
            )}
            <button
              type="button"
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity duration-180 hover:opacity-80 hover:underline"
              onClick={onOpenFlaggedModal}
            >
              View all
            </button>
          </div>
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div className="skeleton-shimmer w-8 h-8 rounded-full shrink-0" />
                <div className="flex-1 ml-2.5">
                  <div className="skeleton-shimmer w-[90px] h-3.5 rounded mb-1.25" />
                  <div className="skeleton-shimmer w-[120px] h-3 rounded" />
                </div>
                <div className="ml-auto text-right shrink-0">
                  <div className="skeleton-shimmer w-[50px] h-3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : recentFlagged.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b] flex-1">
            <FiFlag size={26} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No flagged reviews in moderation queue.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="grid gap-2 mt-1.5">
              {paginatedFlagged.map((item, idx) => (
                <div
                  className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                  key={item.id || `${item.name}-${item.product}-${idx}`}
                  onClick={onOpenFlaggedModal}
                >
                  <span className="w-8 h-8 rounded-lg grid place-items-center bg-[#e7efff] text-[#0056c3] text-xs font-extrabold border border-[#dfe4ef] shrink-0">
                    {item.initials || "U"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-xs font-bold text-[#10172f] truncate">
                      {item.name}
                    </strong>
                    <span className="block text-[10.5px] text-[#64748b] truncate mt-px">
                      {item.product}
                    </span>
                  </div>
                  <div className="ml-auto text-right shrink-0">
                    <RatingStars rating={item.rating} compact />
                    <span className="text-[10.5px] text-[#64748b] mt-0.5 block font-medium">
                      {item.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {totalFlaggedPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(flaggedPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(flaggedPage * ITEMS_PER_PAGE, recentFlagged.length)} of {recentFlagged.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={flaggedPage <= 1}
                    onClick={() => setFlaggedPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalFlaggedPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = flaggedPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setFlaggedPage(page)}
                        className={`w-6 h-6 rounded-md text-[11px] font-bold grid place-items-center cursor-pointer transition-all ${
                          isActive
                            ? "bg-[#0056c3] text-white border border-[#0056c3] shadow-xs"
                            : "border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={flaggedPage >= totalFlaggedPages}
                    onClick={() => setFlaggedPage((p) => Math.min(totalFlaggedPages, p + 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Next page"
                    aria-label="Next page"
                  >
                    <FiChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Card 3: Review Sentiment Overview */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Review Sentiment Overview</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity duration-180 hover:opacity-80 hover:underline"
            onClick={onOpenSentimentModal}
          >
            View all
          </button>
        </div>
        <div
          className="grid gap-1 cursor-pointer"
          onClick={onOpenSentimentModal}
        >
          <div className="grid grid-cols-[1fr_68px_48px] gap-2 items-center pb-1.5 border-b border-[#edf0f6] text-[#10172f] text-[11px] font-bold">
            <span>Sentiment</span>
            <span className="text-right">Reviews</span>
            <span className="text-right">Share</span>
          </div>
          {sentiment.map((item) => (
            <div
              className="grid grid-cols-[1fr_68px_48px] gap-2 items-center py-1 border-b border-[#edf0f6]/60 last:border-b-0"
              key={item.label}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-[7px] h-[7px] rounded-full shrink-0"
                    style={{ background: item.color }}
                  />
                  <span className="text-xs font-medium text-[#10172f]">
                    {item.label}
                  </span>
                </div>
                <div className="w-full h-1 bg-[#f1f5f9] rounded-full overflow-hidden flex mt-0.75">
                  <i
                    className="h-1 rounded-full block"
                    style={{ background: item.color, width: item.percent }}
                  />
                </div>
              </div>
              <span className="text-right font-medium text-[11.5px] text-[#10172f]">
                {item.count}
              </span>
              <span
                className="text-right font-medium text-[11.5px]"
                style={{ color: item.color }}
              >
                {item.percent}
              </span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5 mt-2.5 pt-2 border-t border-[#ededf8]">
          <div className="p-[8px_10px] border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10px] font-semibold">
              Avg Response Time
            </span>
            <div className="mt-0.5">
              <strong className="text-[13px] font-extrabold text-[#10172f]">
                {Number(computedTotalReviews.replace(/[^0-9]/g, "")) > 0 ? "1.8 days" : "—"}
              </strong>
              <em className="ml-1.5 text-[#16a34a] not-italic text-[10.5px] font-extrabold">
                ↓ 0.5 days
              </em>
            </div>
          </div>
          <div className="p-[8px_10px] border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10px] font-semibold">
              Merchant Replies
            </span>
            <div className="mt-0.5">
              <strong className="text-[13px] font-extrabold text-[#10172f]">
                {computedRepliedCount}
              </strong>
              <em className="ml-1.5 text-[#16a34a] not-italic text-[10.5px] font-extrabold">
                ↑ 14.6%
              </em>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
