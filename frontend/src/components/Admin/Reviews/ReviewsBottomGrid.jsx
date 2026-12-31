import React, { useState, useMemo, useEffect } from "react";
import { FiAward, FiMessageSquare, FiFileText, FiPackage, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  productImages,
  topProducts as defaultTopProducts,
  recentReplies as defaultRecentReplies,
  moderationNotes as defaultModerationNotes,
} from "./ReviewsShared";

const noteToneClasses = {
  orange: "bg-[#fff0d7] text-[#d77a00] border border-[#ffe1b5]",
  green: "bg-[#ddf6e4] text-[#0b6b1d] border border-[#c0ebd0]",
  blue: "bg-[#e3edff] text-[#0056c3] border border-[#cadcff]",
};

const ITEMS_PER_PAGE = 3;

export default function ReviewsBottomGrid({
  topProducts = defaultTopProducts,
  recentReplies = defaultRecentReplies,
  moderationNotes = defaultModerationNotes,
  onOpenTopProductsModal,
  onOpenRepliesModal,
  onOpenNotesModal,
  onAddNote,
}) {
  const [topProductsPage, setTopProductsPage] = useState(1);
  const [repliesPage, setRepliesPage] = useState(1);
  const [notesPage, setNotesPage] = useState(1);

  const totalTopProductsPages = Math.max(1, Math.ceil(topProducts.length / ITEMS_PER_PAGE));
  const totalRepliesPages = Math.max(1, Math.ceil(recentReplies.length / ITEMS_PER_PAGE));
  const totalNotesPages = Math.max(1, Math.ceil(moderationNotes.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (topProductsPage > totalTopProductsPages) setTopProductsPage(1);
  }, [totalTopProductsPages, topProductsPage]);

  useEffect(() => {
    if (repliesPage > totalRepliesPages) setRepliesPage(1);
  }, [totalRepliesPages, repliesPage]);

  useEffect(() => {
    if (notesPage > totalNotesPages) setNotesPage(1);
  }, [totalNotesPages, notesPage]);

  const paginatedTopProducts = useMemo(() => {
    const start = (topProductsPage - 1) * ITEMS_PER_PAGE;
    return topProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [topProducts, topProductsPage]);

  const paginatedReplies = useMemo(() => {
    const start = (repliesPage - 1) * ITEMS_PER_PAGE;
    return recentReplies.slice(start, start + ITEMS_PER_PAGE);
  }, [recentReplies, repliesPage]);

  const paginatedNotes = useMemo(() => {
    const start = (notesPage - 1) * ITEMS_PER_PAGE;
    return moderationNotes.slice(start, start + ITEMS_PER_PAGE);
  }, [moderationNotes, notesPage]);

  return (
    <section className="grid grid-cols-3 max-[1200px]:grid-cols-1 gap-3.5 items-stretch">
      {/* Card 4: Top Reviewed Products */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Top Reviewed Products</h3>
          <div className="flex items-center gap-2">
            {totalTopProductsPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTopProductsPage((p) => Math.max(1, p - 1))}
                  disabled={topProductsPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {topProductsPage}/{totalTopProductsPages}
                </span>
                <button
                  type="button"
                  onClick={() => setTopProductsPage((p) => Math.min(totalTopProductsPages, p + 1))}
                  disabled={topProductsPage >= totalTopProductsPages}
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
              onClick={onOpenTopProductsModal}
            >
              View all
            </button>
          </div>
        </div>
        {topProducts.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center text-[#64748b] flex-1">
            <FiAward size={26} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No reviewed products recorded yet.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex flex-col gap-2 mt-1.5">
              {paginatedTopProducts.map((item) => (
                <div
                  className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white min-h-[58px] transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                  key={item.rank}
                  onClick={onOpenTopProductsModal}
                >
                  <span className="w-[26px] h-[26px] rounded-[6px] bg-[#f8faff] border border-[#dfe4ef] grid place-items-center text-[11.5px] font-extrabold text-[#0056c3] shrink-0">
                    {item.rank}
                  </span>
                  <span className="w-9 h-9 rounded-lg overflow-hidden border border-[#dfe4ef] bg-[#f8faff] grid place-items-center shrink-0">
                    {item.image && productImages[item.image] ? (
                      <img
                        src={productImages[item.image]}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    ) : item.image && item.image.startsWith("http") ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiPackage className="text-[#0056c3]" size={16} />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-[12.5px] font-bold text-[#10172f] truncate">
                      {item.name}
                    </strong>
                    <small className="block text-[11px] text-[#64748b] mt-0.5">
                      {item.count}
                    </small>
                  </div>
                  <span className="text-[11.5px] font-extrabold text-[#16a34a] bg-[#f0fdf4] px-2 py-0.75 rounded-[5px] border border-[#dcfce7] shrink-0">
                    {item.rating} ★
                  </span>
                </div>
              ))}
            </div>

            {totalTopProductsPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(topProductsPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(topProductsPage * ITEMS_PER_PAGE, topProducts.length)} of {topProducts.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={topProductsPage <= 1}
                    onClick={() => setTopProductsPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalTopProductsPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = topProductsPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setTopProductsPage(page)}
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
                    disabled={topProductsPage >= totalTopProductsPages}
                    onClick={() => setTopProductsPage((p) => Math.min(totalTopProductsPages, p + 1))}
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

      {/* Card 5: Recent Merchant Replies */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Recent Merchant Replies</h3>
          <div className="flex items-center gap-2">
            {totalRepliesPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRepliesPage((p) => Math.max(1, p - 1))}
                  disabled={repliesPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {repliesPage}/{totalRepliesPages}
                </span>
                <button
                  type="button"
                  onClick={() => setRepliesPage((p) => Math.min(totalRepliesPages, p + 1))}
                  disabled={repliesPage >= totalRepliesPages}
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
              onClick={onOpenRepliesModal}
            >
              View all
            </button>
          </div>
        </div>
        {recentReplies.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center text-[#64748b] flex-1">
            <FiMessageSquare size={26} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No merchant replies sent yet.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex flex-col gap-2 mt-1.5">
              {paginatedReplies.map((item, idx) => (
                <div
                  className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white min-h-[58px] transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                  key={item.product || idx}
                  onClick={onOpenRepliesModal}
                >
                  <span className="w-9 h-9 rounded-lg overflow-hidden border border-[#dfe4ef] bg-[#f8faff] grid place-items-center shrink-0">
                    {item.image && productImages[item.image] ? (
                      <img
                        src={productImages[item.image]}
                        alt={item.product}
                        className="w-full h-full object-contain"
                      />
                    ) : item.image && item.image.startsWith("http") ? (
                      <img
                        src={item.image}
                        alt={item.product}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiMessageSquare className="text-[#0056c3]" size={16} />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-[12.5px] font-bold text-[#10172f] truncate">
                      {item.product}
                    </strong>
                    <span className="block text-[10.5px] text-[#64748b] mt-px">
                      {item.meta}
                    </span>
                    <p className="m-[2px_0_0] text-[#4b5563] text-[11px] leading-[1.35] truncate max-md:whitespace-normal max-md:line-clamp-2">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {totalRepliesPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(repliesPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(repliesPage * ITEMS_PER_PAGE, recentReplies.length)} of {recentReplies.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={repliesPage <= 1}
                    onClick={() => setRepliesPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalRepliesPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = repliesPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setRepliesPage(page)}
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
                    disabled={repliesPage >= totalRepliesPages}
                    onClick={() => setRepliesPage((p) => Math.min(totalRepliesPages, p + 1))}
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

      {/* Card 6: Moderation Notes */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Moderation Notes</h3>
          <div className="flex items-center gap-2">
            {totalNotesPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setNotesPage((p) => Math.max(1, p - 1))}
                  disabled={notesPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {notesPage}/{totalNotesPages}
                </span>
                <button
                  type="button"
                  onClick={() => setNotesPage((p) => Math.min(totalNotesPages, p + 1))}
                  disabled={notesPage >= totalNotesPages}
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
              onClick={onAddNote}
            >
              + Add Note
            </button>
          </div>
        </div>
        {moderationNotes.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center text-[#64748b] flex-1">
            <FiFileText size={26} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No internal moderation notes recorded.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex flex-col gap-2 mt-1.5">
              {paginatedNotes.map((n) => {
                const Icon = n.icon || FiFileText;
                return (
                  <div
                    className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white min-h-[58px] transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer max-md:items-start"
                    key={n.id}
                    onClick={onOpenNotesModal}
                  >
                    <span
                      className={`w-9 h-9 rounded-lg grid place-items-center text-[15px] shrink-0 ${
                        noteToneClasses[n.tone] || noteToneClasses.blue
                      }`}
                    >
                      <Icon />
                    </span>
                    <div className="flex-1 min-w-0">
                      <strong className="block text-[12.5px] font-medium text-[#10172f] leading-[1.35] max-md:text-xs max-md:break-words">
                        {n.title}
                      </strong>
                      <span className="block text-[10.5px] text-[#64748b] font-normal mt-0.5">
                        {n.date} · By {n.author}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalNotesPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(notesPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(notesPage * ITEMS_PER_PAGE, moderationNotes.length)} of {moderationNotes.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={notesPage <= 1}
                    onClick={() => setNotesPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalNotesPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = notesPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setNotesPage(page)}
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
                    disabled={notesPage >= totalNotesPages}
                    onClick={() => setNotesPage((p) => Math.min(totalNotesPages, p + 1))}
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
    </section>
  );
}
