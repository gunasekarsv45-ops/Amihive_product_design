import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/**
 * AdminPagination
 * Displays pagination controls in a chunked 3-page window format:
 *   < 1 2 3 >
 *   < 4 5 6 >
 *   < 7 8 9 >
 * 
 * Props:
 * - currentPage: number (1-based index)
 * - totalPages: number
 * - onPageChange: function(newPage: number)
 * - windowSize: number (default 3)
 * - className: string
 */
export default function AdminPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  windowSize = 3,
  className = "",
}) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const activePage = Math.min(Math.max(1, Number(currentPage) || 1), safeTotalPages);

  // Group chunking: 1-3 -> group 0, 4-6 -> group 1, etc.
  const currentGroup = Math.floor((activePage - 1) / windowSize);
  const startPage = currentGroup * windowSize + 1;
  const endPage = Math.min(startPage + windowSize - 1, safeTotalPages);

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  const handlePrev = () => {
    if (activePage > 1 && onPageChange) {
      onPageChange(activePage - 1);
    }
  };

  const handleNext = () => {
    if (activePage < safeTotalPages && onPageChange) {
      onPageChange(activePage + 1);
    }
  };

  const handlePageClick = (page) => {
    if (page !== activePage && onPageChange) {
      onPageChange(page);
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        disabled={activePage <= 1}
        onClick={handlePrev}
        className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-[#c2c6d5] disabled:hover:text-[#191b23]"
        title="Previous page"
        aria-label="Previous page"
      >
        <FiChevronLeft className="w-3.5 h-3.5" />
      </button>

      {pages.map((page) => {
        const isActive = activePage === page;
        return (
          <button
            key={page}
            type="button"
            onClick={() => handlePageClick(page)}
            className={`w-8 h-8 rounded-lg border text-xs font-bold grid place-items-center cursor-pointer transition-all ${
              isActive
                ? "!bg-[#0056c3] !text-white !border-[#0056c3] shadow-sm"
                : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        disabled={activePage >= safeTotalPages}
        onClick={handleNext}
        className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-[#c2c6d5] disabled:hover:text-[#191b23]"
        title="Next page"
        aria-label="Next page"
      >
        <FiChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
