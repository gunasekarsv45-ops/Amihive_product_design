import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiDownload, FiShield, FiAlertTriangle, FiRefreshCw, FiImage } from "react-icons/fi";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import { imgUrl } from "../../../services/auth/api";

import ReviewsKpis from "./ReviewsKpis";
import ReviewsFilters from "./ReviewsFilters";
import ReviewsTable from "./ReviewsTable";
import ReviewsSummaryGrid from "./ReviewsSummaryGrid";
import ReviewsBottomGrid from "./ReviewsBottomGrid";
import ReplyModal from "./ReplyModal";
import ModerationModal from "./ModerationModal";
import NoteModal from "./NoteModal";
import DeleteReviewModal from "./DeleteReviewModal";
import RatingBreakdownModal from "./RatingBreakdownModal";
import FlaggedReviewsModal from "./FlaggedReviewsModal";
import SentimentOverviewModal from "./SentimentOverviewModal";
import TopReviewedProductsModal from "./TopReviewedProductsModal";
import RecentMerchantRepliesModal from "./RecentMerchantRepliesModal";
import ModerationNotesModal from "./ModerationNotesModal";
import ReviewsToast from "./ReviewsToast";
import { useAdminReviews } from "../../../context/AdminReviewsContext";

// All customer photos attached to a review
function getReviewPhotos(review) {
  if (!review) return [];
  if (Array.isArray(review.images) && review.images.length > 0) {
    return review.images.filter(Boolean);
  }
  return review.imageUrl ? [review.imageUrl] : [];
}

export default function ReviewsPageContent() {
  const {
    reviews,
    moderationNotes,
    loading,
    updating,
    error,
    toast,
    showToast,
    refreshData,
    approveReview,
    flagReview,
    rejectReview,
    replyToReview,
    deleteReview,
    addModerationNote,
    dynamicKpis,
    dynamicTabs,
    dynamicRatingBreakdown,
    dynamicSentiment,
    dynamicTopProducts,
    dynamicRecentFlagged,
    dynamicRecentReplies,
    productOptions,
  } = useAdminReviews();

  const [tab, setTab] = useState("All Reviews");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("All Ratings");
  const [product, setProduct] = useState("All Products");
  const [status, setStatus] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [rowMenuOpenId, setRowMenuOpenId] = useState(null);

  const [drawer, setDrawer] = useState(null);
  const [replyReview, setReplyReview] = useState(null);
  const [deleteReviewTarget, setDeleteReviewTarget] = useState(null);
  const [moderationOpen, setModerationOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [flaggedModalOpen, setFlaggedModalOpen] = useState(false);
  const [sentimentModalOpen, setSentimentModalOpen] = useState(false);
  const [topProductsModalOpen, setTopProductsModalOpen] = useState(false);
  const [repliesModalOpen, setRepliesModalOpen] = useState(false);
  const [notesModalOpen, setNotesModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return reviews.filter((review) => {
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        review.reviewer?.toLowerCase().includes(q) ||
        review.product?.toLowerCase().includes(q) ||
        review.title?.toLowerCase().includes(q) ||
        review.email?.toLowerCase().includes(q);
      const tabOk =
        tab === "All Reviews" ||
        (tab === "Pending" && review.status === "Pending") ||
        (tab === "Published" && review.status === "Published") ||
        (tab === "Flagged" && review.status === "Flagged") ||
        (tab === "Replied" && (review.response === "Replied" || review.merchantReply));
      const ratingOk =
        rating === "All Ratings" ||
        review.rating === Number(rating.replace(/[^0-9]/g, ""));
      const productOk =
        product === "All Products" || review.product === product;
      const statusOk = status === "All Statuses" || review.status === status;
      return searchOk && tabOk && ratingOk && productOk && statusOk;
    });
  }, [reviews, tab, search, rating, product, status]);

  const drawerPhotos = useMemo(() => getReviewPhotos(drawer), [drawer]);

  const exportCSV = () => {
    const rows = [
      [
        "Reviewer",
        "Email",
        "Product",
        "SKU",
        "Rating",
        "Review Title",
        "Submitted",
        "Status",
        "Response",
      ],
      ...filtered.map((r) => [
        r.reviewer,
        r.email,
        r.product,
        r.sku,
        r.rating,
        r.title,
        `${r.submittedDate} ${r.submittedTime}`,
        r.status,
        r.response,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "reviews.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Reviews exported successfully.");
  };

  const handleApprove = (id) => {
    approveReview(id)
      .then((updated) => {
        if (drawer?.id === id) setDrawer(updated);
      })
      .catch((err) => {
        console.error("[ReviewsPage] Approve error:", err);
      })
      .finally(() => {
        // Complete approve review
      });
  };

  const handleFlag = (id) => {
    flagReview(id)
      .then((updated) => {
        if (drawer?.id === id) setDrawer(updated);
      })
      .catch((err) => {
        console.error("[ReviewsPage] Flag error:", err);
      })
      .finally(() => {
        // Complete flag review
      });
  };

  const handleReject = (id) => {
    rejectReview(id)
      .then((updated) => {
        if (drawer?.id === id) setDrawer(updated);
      })
      .catch((err) => {
        console.error("[ReviewsPage] Reject error:", err);
      })
      .finally(() => {
        // Complete reject review
      });
  };

  const handleSaveReply = (id, replyText) => {
    replyToReview(id, replyText)
      .then((updated) => {
        if (drawer?.id === id) setDrawer(updated);
        setReplyReview(null);
      })
      .catch((err) => {
        console.error("[ReviewsPage] Reply error:", err);
      })
      .finally(() => {
        // Complete reply review
      });
  };

  const handleConfirmDelete = (target) => {
    deleteReview(target.id, target.reviewer)
      .then(() => {
        if (drawer?.id === target.id) setDrawer(null);
      })
      .catch((err) => {
        console.error("[ReviewsPage] Delete error:", err);
      })
      .finally(() => {
        setDeleteReviewTarget(null);
      });
  };

  // Error State with Retry
  if (error) {
    return (
      <div className="p-8 max-[650px]:p-4 min-h-[60vh] grid place-items-center">
        <div className="bg-white border border-[#fed7d7] rounded-2xl p-6 text-center max-w-md shadow-md">
          <div className="w-12 h-12 rounded-full bg-[#fff5f5] text-[#e53e3e] grid place-items-center mx-auto mb-3">
            <FiAlertTriangle size={24} />
          </div>
          <h2 className="text-lg font-bold text-[#1a202c] mb-1">Failed to Load Reviews</h2>
          <p className="text-xs text-[#718096] mb-4 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={refreshData}
            className="h-9 px-4 rounded-lg bg-[#0056c3] hover:bg-[#00449d] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FiRefreshCw /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',system-ui,sans-serif]">
      {/* Page Header */}
      <div className="flex justify-between gap-5 items-end mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:mb-4">
        <div>
          <h1 className="text-[30px] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#191b23]">
            Reviews Management
          </h1>
          <p className="m-[6px_0_0] text-[13.5px] max-md:text-xs text-[#424753] font-medium leading-[1.4]">
            Monitor, moderate, analyze, and respond to customer reviews across
            your products.
          </p>
        </div>
        <div className="flex gap-2.5 max-md:grid max-md:grid-cols-2 max-md:w-full max-md:gap-2">
          <button
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={exportCSV}
          >
            <FiDownload /> Export
          </button>
          <button
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={() => setModerationOpen(true)}
          >
            <FiShield /> Moderate
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <ReviewsKpis kpis={dynamicKpis} loading={loading} />

      {/* Full Width Reviews Table Panel */}
      <section className="mb-4">
        <div
          className={`grid grid-cols-1 items-start gap-4 mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 ${
            drawer
              ? "max-[980px]:grid-cols-1 min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
              : ""
          }`}
        >
          <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden m-0">
            <ReviewsFilters
              tabs={dynamicTabs}
              tab={tab}
              setTab={setTab}
              search={search}
              setSearch={setSearch}
              rating={rating}
              setRating={setRating}
              product={product}
              setProduct={setProduct}
              productOptions={productOptions}
              status={status}
              setStatus={setStatus}
              dateFilter={dateFilter}
              setDateFilter={setDateFilter}
              onApplyFilters={() => showToast("Filter options applied.")}
            />

            <ReviewsTable
              loading={loading}
              filtered={filtered}
              drawer={drawer}
              setDrawer={setDrawer}
              rowMenuOpenId={rowMenuOpenId}
              setRowMenuOpenId={setRowMenuOpenId}
              onApprove={handleApprove}
              onFlag={handleFlag}
              onReject={handleReject}
              onReply={setReplyReview}
              onDelete={setDeleteReviewTarget}
            />
          </div>

          <AnimatePresence>
            {drawer && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-3.5"
              >
                <IntegrationDetailsDrawer
                  item={drawer}
                  title="Review Details"
                  editLabel="Reply / Moderate"
                  onClose={() => setDrawer(null)}
                  onEdit={() => {
                    setDrawer(null);
                    setReplyReview(drawer);
                  }}
                  onToast={(msg) => showToast(msg)}
                />

                {/* Customer photos attached to this review */}
                {drawerPhotos.length > 0 && (
                  <div className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-7 h-7 rounded-lg grid place-items-center bg-[#f3f3fe] text-[#0056c3] text-sm">
                        <FiImage />
                      </span>
                      <h3 className="m-0 text-sm font-extrabold text-[#10172f]">
                        Customer Photos
                      </h3>
                      <span className="ml-auto text-[11px] font-bold text-[#64748b]">
                        {drawerPhotos.length} {drawerPhotos.length === 1 ? "photo" : "photos"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {drawerPhotos.map((url, i) => {
                        const src = imgUrl(url);
                        return (
                          <a
                            key={`${url}-${i}`}
                            href={src}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open full image"
                            className="block aspect-square rounded-lg overflow-hidden border border-[#dfe4ef] bg-[#f6f7fa] hover:opacity-90 hover:border-[#0056c3] transition-all"
                          >
                            <img
                              src={src}
                              alt={`Customer review photo ${i + 1}`}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Performance & Summary Grid (Positioned Below Table) */}
      <ReviewsSummaryGrid
        loading={loading}
        totalReviews={reviews.length}
        repliedCount={dynamicRecentReplies.length}
        ratingBreakdown={dynamicRatingBreakdown}
        recentFlagged={dynamicRecentFlagged}
        sentiment={dynamicSentiment}
        onOpenRatingModal={() => setRatingModalOpen(true)}
        onOpenFlaggedModal={() => setFlaggedModalOpen(true)}
        onOpenSentimentModal={() => setSentimentModalOpen(true)}
      />

      {/* Bottom Cards */}
      <ReviewsBottomGrid
        topProducts={dynamicTopProducts}
        recentReplies={dynamicRecentReplies}
        moderationNotes={moderationNotes}
        onOpenTopProductsModal={() => setTopProductsModalOpen(true)}
        onOpenRepliesModal={() => setRepliesModalOpen(true)}
        onOpenNotesModal={() => setNotesModalOpen(true)}
        onAddNote={() => setNoteOpen(true)}
      />

      {/* Detail Modals for 6 Cards */}
      <AnimatePresence>
        {ratingModalOpen && (
          <RatingBreakdownModal
            ratingBreakdown={dynamicRatingBreakdown}
            totalReviews={reviews.length}
            averageRating={dynamicKpis[2]?.[1]}
            onClose={() => setRatingModalOpen(false)}
            toast={(t) => showToast(t.message || "Rating report exported.")}
          />
        )}
        {flaggedModalOpen && (
          <FlaggedReviewsModal
            recentFlagged={dynamicRecentFlagged}
            onClose={() => setFlaggedModalOpen(false)}
            toast={(t) => showToast(t.message || "Flagged queue exported.")}
          />
        )}
        {sentimentModalOpen && (
          <SentimentOverviewModal
            sentiment={dynamicSentiment}
            totalReviews={reviews.length}
            repliedCount={dynamicRecentReplies.length}
            onClose={() => setSentimentModalOpen(false)}
            toast={(t) => showToast(t.message || "Sentiment report exported.")}
          />
        )}
        {topProductsModalOpen && (
          <TopReviewedProductsModal
            topProducts={dynamicTopProducts}
            onClose={() => setTopProductsModalOpen(false)}
            toast={(t) => showToast(t.message || "Top products exported.")}
          />
        )}
        {repliesModalOpen && (
          <RecentMerchantRepliesModal
            recentReplies={dynamicRecentReplies}
            responseRate={dynamicKpis[4]?.[1]}
            onClose={() => setRepliesModalOpen(false)}
            toast={(t) => showToast(t.message || "Merchant replies exported.")}
          />
        )}
        {notesModalOpen && (
          <ModerationNotesModal
            moderationNotes={moderationNotes}
            onClose={() => setNotesModalOpen(false)}
            toast={(t) => showToast(t.message || "Moderation notes exported.")}
            onAddNote={() => {
              setNotesModalOpen(false);
              setNoteOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Reply Modal */}
      <AnimatePresence>
        {replyReview && (
          <ReplyModal
            review={replyReview}
            isSubmitting={updating}
            onClose={() => setReplyReview(null)}
            onSave={handleSaveReply}
          />
        )}
      </AnimatePresence>

      {/* Moderation Queue Modal */}
      <AnimatePresence>
        {moderationOpen && (
          <ModerationModal
            reviews={reviews}
            onClose={() => setModerationOpen(false)}
            onPublishFlagged={() => {
              setModerationOpen(false);
              setTab("Flagged");
              setStatus("All Statuses");
              showToast("Flagged review queue opened.");
            }}
          />
        )}
      </AnimatePresence>

      {/* Note Modal */}
      <AnimatePresence>
        {noteOpen && (
          <NoteModal
            onClose={() => setNoteOpen(false)}
            onSave={(noteText) => {
              addModerationNote(noteText);
              setNoteOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Review Caution Modal */}
      <AnimatePresence>
        {deleteReviewTarget && (
          <DeleteReviewModal
            review={deleteReviewTarget}
            onClose={() => setDeleteReviewTarget(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <ReviewsToast toast={toast} />
    </div>
  );
}