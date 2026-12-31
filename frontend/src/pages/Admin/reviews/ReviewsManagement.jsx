
import React from "react";
import { ReviewsPageContent } from "../../../components/Admin/Reviews";
import { AdminReviewsProvider } from "../../../context/AdminReviewsContext";

export default function ReviewsManagement() {
  return (
    <AdminReviewsProvider>
      <div className="reviews-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <ReviewsPageContent />
      </div>
    </AdminReviewsProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Reviews";
