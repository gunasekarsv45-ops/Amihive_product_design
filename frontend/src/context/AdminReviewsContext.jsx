import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminReviewService, {
  mapReviewResponse,
} from "../services/Admin/adminReviewService";
import {
  computeReviewsKpis,
  computeReviewsTabs,
  computeRatingBreakdown,
  computeSentiment,
  computeTopProducts,
  computeRecentFlagged,
  computeRecentReplies,
} from "../components/Admin/Reviews/ReviewsShared";

const AdminReviewsContext = createContext(null);

export function AdminReviewsProvider({ children }) {
  const [reviews, setReviews] = useState([]);
  const [moderationNotes, setModerationNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, title = "Reviews Updated") => {
    setToast({ title, message });
    clearTimeout(window.__reviewCtxToast);
    window.__reviewCtxToast = setTimeout(() => setToast(null), 3000);
  }, []);

  /**
   * 1. LOAD INITIAL DATA ON PAGE LOAD
   * Endpoint: GET /reviews/admin
   * Uses .then(), .catch(), .finally()
   */
  const loadInitialData = useCallback(() => {
    setLoading(true);
    setError(null);

    adminReviewService
      .getAllAdminReviews()
      .then((res) => {
        const rawList = Array.isArray(res)
          ? res
          : res?.data && Array.isArray(res.data)
          ? res.data
          : [];
        const mappedList = rawList.map(mapReviewResponse).filter(Boolean);
        setReviews(mappedList);
      })
      .catch((err) => {
        console.error("[AdminReviewsContext] Error loading reviews:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError(
            "Admin access required. Please log in with administrative privileges."
          );
        } else {
          setError(err?.message || "Failed to load customer reviews from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  /**
   * 2. APPROVE / PUBLISH REVIEW
   * Endpoint: PUT /reviews/admin/{id}/approve
   * Uses .then(), .catch(), .finally()
   */
  const approveReview = useCallback(
    (reviewId) => {
      setUpdating(true);
      return adminReviewService
        .approveReview(reviewId)
        .then((updatedDto) => {
          const mapped = mapReviewResponse(updatedDto);
          setReviews((prev) =>
            prev.map((r) => (r.id === reviewId ? { ...r, ...mapped } : r))
          );
          showToast("Review published successfully.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminReviewsContext] Error approving review:", err);
          showToast(err?.message || "Failed to approve review.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 3. FLAG REVIEW
   * Endpoint: PUT /reviews/admin/{id}/flag
   * Uses .then(), .catch(), .finally()
   */
  const flagReview = useCallback(
    (reviewId) => {
      setUpdating(true);
      return adminReviewService
        .flagReview(reviewId)
        .then((updatedDto) => {
          const mapped = mapReviewResponse(updatedDto);
          setReviews((prev) =>
            prev.map((r) => (r.id === reviewId ? { ...r, ...mapped } : r))
          );
          showToast("Review flagged for moderation.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminReviewsContext] Error flagging review:", err);
          showToast(err?.message || "Failed to flag review.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 4. REJECT REVIEW
   * Endpoint: PUT /reviews/admin/{id}/reject
   * Uses .then(), .catch(), .finally()
   */
  const rejectReview = useCallback(
    (reviewId) => {
      setUpdating(true);
      return adminReviewService
        .rejectReview(reviewId)
        .then((updatedDto) => {
          const mapped = mapReviewResponse(updatedDto);
          setReviews((prev) =>
            prev.map((r) => (r.id === reviewId ? { ...r, ...mapped } : r))
          );
          showToast("Review rejected successfully.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminReviewsContext] Error rejecting review:", err);
          showToast(err?.message || "Failed to reject review.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 5. REPLY TO REVIEW
   * Endpoint: PUT /reviews/admin/{id}/reply
   * Uses .then(), .catch(), .finally()
   */
  const replyToReview = useCallback(
    (reviewId, replyText) => {
      setUpdating(true);
      return adminReviewService
        .replyToReview(reviewId, replyText)
        .then((updatedDto) => {
          const mapped = mapReviewResponse(updatedDto);
          setReviews((prev) =>
            prev.map((r) => (r.id === reviewId ? { ...r, ...mapped } : r))
          );
          showToast("Merchant reply saved successfully.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminReviewsContext] Error saving reply:", err);
          showToast(err?.message || "Failed to save reply.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 6. DELETE REVIEW BY ADMIN
   * Endpoint: DELETE /reviews/admin/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteReview = useCallback(
    (reviewId, reviewerName = "Customer") => {
      setUpdating(true);
      return adminReviewService
        .deleteReviewByAdmin(reviewId)
        .then(() => {
          setReviews((prev) => prev.filter((r) => r.id !== reviewId));
          showToast(`Review by ${reviewerName} deleted successfully.`);
        })
        .catch((err) => {
          console.error("[AdminReviewsContext] Error deleting review:", err);
          showToast(err?.message || "Failed to delete review.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 7. ADD INTERNAL MODERATION NOTE
   */
  const addModerationNote = useCallback(
    (noteText) => {
      const title =
        typeof noteText === "string" ? noteText.trim() : noteText?.title || "Note";
      const newNote = {
        id: Date.now(),
        title,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        author: "Admin",
        tone: "blue",
      };
      setModerationNotes((prev) => [newNote, ...prev]);
      showToast("Moderation note added.");
    },
    [showToast]
  );

  // Dynamic calculated analytics
  const dynamicKpis = useMemo(() => computeReviewsKpis(reviews), [reviews]);
  const dynamicTabs = useMemo(() => computeReviewsTabs(reviews), [reviews]);
  const dynamicRatingBreakdown = useMemo(
    () => computeRatingBreakdown(reviews),
    [reviews]
  );
  const dynamicSentiment = useMemo(() => computeSentiment(reviews), [reviews]);
  const dynamicTopProducts = useMemo(
    () => computeTopProducts(reviews),
    [reviews]
  );
  const dynamicRecentFlagged = useMemo(
    () => computeRecentFlagged(reviews),
    [reviews]
  );
  const dynamicRecentReplies = useMemo(
    () => computeRecentReplies(reviews),
    [reviews]
  );

  const productOptions = useMemo(() => {
    const set = new Set(reviews.map((r) => r.product).filter(Boolean));
    return [
      { value: "All Products", label: "Product: All" },
      ...Array.from(set).map((p) => ({ value: p, label: p })),
    ];
  }, [reviews]);

  const value = {
    reviews,
    setReviews,
    moderationNotes,
    loading,
    updating,
    error,
    toast,
    showToast,
    refreshData: loadInitialData,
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
  };

  return (
    <AdminReviewsContext.Provider value={value}>
      {children}
    </AdminReviewsContext.Provider>
  );
}

/**
 * Custom Hook: useAdminReviews
 */
export function useAdminReviews() {
  const context = useContext(AdminReviewsContext);
  if (!context) {
    throw new Error("useAdminReviews must be used within an AdminReviewsProvider");
  }
  return context;
}

export default AdminReviewsContext;
