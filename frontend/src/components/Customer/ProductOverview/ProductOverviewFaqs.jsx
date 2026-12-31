import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProductQuestions } from "../../../context/ProductQuestionsContext";

function formatAnsweredDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function ProductOverviewFaqs({ product = null, storeInfo = null }) {
  const navigate = useNavigate();
  const {
    questions,
    totalElements,
    isLast,
    isLoading,
    isLoadingMore,
    error,
    isSubmitting,
    submitError,
    submitSuccess,
    mySubmittedQuestions,
    isAuthenticated,
    fetchQuestions,
    loadMoreQuestions,
    askQuestion,
    clearSubmitFeedback,
  } = useProductQuestions();

  const [searchQuery, setSearchQuery] = useState("");
  const [openQuestionId, setOpenQuestionId] = useState(null);
  const [questionText, setQuestionText] = useState("");

  const storeTeamLabel = storeInfo?.storeName
    ? `Answered by ${storeInfo.storeName} Team`
    : "Answered by Amihive Team";

  // Reset local UI state when product changes
  useEffect(() => {
    setSearchQuery("");
    setQuestionText("");
    setOpenQuestionId(null);
  }, [product?.id]);

  // Auto-open first answered question once loaded
  useEffect(() => {
    if (questions.length > 0 && openQuestionId === null) {
      setOpenQuestionId(questions[0].id);
    }
  }, [questions, openQuestionId]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter(
      (item) =>
        (item.question || "").toLowerCase().includes(q) ||
        (item.answer || "").toLowerCase().includes(q) ||
        (item.askedBy || "").toLowerCase().includes(q)
    );
  }, [questions, searchQuery]);

  if (!product) return null;

  const charCount = questionText.replace(/\s+/g, " ").trim().length;

  const handleToggle = (id) => {
    setOpenQuestionId((prev) => (prev === id ? null : id));
  };

  const handleAskSubmit = (e) => {
    e.preventDefault();
    askQuestion(questionText).then((result) => {
      if (result?.ok) {
        setQuestionText("");
      }
    });
  };

  return (
    <section
      id="faqs"
      className="w-full py-space-xl bg-surface-container-low border-t border-outline-variant/15"
    >
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex flex-col gap-space-lg">
        {/* Section Header + Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
                Customer Questions &amp; Answers
              </span>
              {totalElements > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed/25 text-secondary font-label-sm text-[11px] font-bold">
                  {totalElements} {totalElements === 1 ? "Answer" : "Answers"}
                </span>
              )}
            </div>
            <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
              Frequently Asked Questions
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Have a question about {product.name}? Search answered questions or ask our team directly.
            </p>
          </div>

          {/* Search Input (Flex-centered) */}
          {questions.length > 0 && (
            <div className="w-full lg:w-[380px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/25 shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-all">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] leading-none select-none shrink-0 flex items-center justify-center">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search Q&A for ${product.name}...`}
                aria-label="Search product questions and answers"
                className="w-full bg-transparent border-0 p-0 text-primary placeholder:text-on-surface-variant/60 font-body-md text-body-md leading-normal focus:outline-none focus:ring-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear Q&A search"
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] leading-none">
                    close
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Ask a Question Card (Endpoint 2) */}
        <form
          onSubmit={handleAskSubmit}
          className="rounded-2xl bg-surface-container-lowest border border-outline-variant/15 p-5 sm:p-6 shadow-xs flex flex-col gap-3.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px] leading-none">
                chat_bubble_outline
              </span>
              <h3 className="font-title-md text-title-md font-bold text-primary">
                Ask a Question about {product.name}
              </h3>
            </div>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="w-fit text-left font-label-sm text-label-sm font-semibold text-secondary hover:text-primary underline underline-offset-4 cursor-pointer"
              >
                Sign in to ask a question
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <textarea
              rows={2}
              maxLength={500}
              value={questionText}
              onChange={(e) => {
                setQuestionText(e.target.value);
                if (submitError || submitSuccess) clearSubmitFeedback();
              }}
              placeholder="e.g. Does this come with a warranty card or extra strap?"
              aria-label="Ask a question about this product"
              className="w-full rounded-xl bg-surface-container-low/60 border border-outline-variant/25 px-4 py-3 text-primary placeholder:text-on-surface-variant/60 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-y min-h-[76px]"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {charCount}/500 characters (minimum 5 characters)
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] leading-none">
                  send
                </span>
                <span>{isSubmitting ? "Submitting..." : "Submit Question"}</span>
              </button>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-error/10 border border-error/25 text-error font-body-sm text-body-sm"
            >
              <span className="material-symbols-outlined text-[18px] leading-none shrink-0">
                error
              </span>
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccess && (
            <div
              role="status"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-fixed/25 border border-secondary/25 text-primary font-body-sm text-body-sm"
            >
              <span className="material-symbols-outlined text-[18px] leading-none shrink-0 text-secondary">
                check_circle
              </span>
              <span>{submitSuccess}</span>
            </div>
          )}

          {/* Customer's just-submitted pending questions */}
          {mySubmittedQuestions.length > 0 && (
            <div className="pt-2 border-t border-outline-variant/10 flex flex-col gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                Your Recent Questions
              </span>
              {mySubmittedQuestions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/15"
                >
                  <span className="font-body-md text-body-md text-primary font-medium">
                    {item.question}
                  </span>
                  <span className="inline-flex w-fit shrink-0 items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed/30 text-secondary font-label-sm text-[11px] font-bold uppercase tracking-wider">
                    Awaiting answer
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Answered Questions List (Endpoint 1) */}
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-space-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/15 text-center flex flex-col items-center gap-3 shadow-xs">
            <span className="material-symbols-outlined text-error text-[28px]">
              warning
            </span>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {error}
            </p>
            <button
              type="button"
              onClick={() => fetchQuestions(product.id, 0, false)}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : questions.length === 0 ? (
          <div className="p-space-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/15 text-center flex flex-col items-center gap-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-surface-container-low text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">help</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
              No questions yet. Be the first to ask.
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              Use the form above to ask anything about {product.name}, and our team will reply shortly.
            </p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="p-space-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/15 text-center flex flex-col items-center gap-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-surface-container-low text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">search_off</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
              No matching questions found
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              We couldn&apos;t find an answer matching &ldquo;{searchQuery}&rdquo;. Try another keyword or submit your question above.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-1 px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredQuestions.map((item) => {
              const isOpen = openQuestionId === item.id;
              const answeredDate = formatAnsweredDate(item.answeredAt);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-surface-container-lowest border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? "border-primary/40 shadow-sm ring-1 ring-primary/10"
                      : "border-outline-variant/15 hover:border-outline-variant/35"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer bg-transparent"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-primary/10 text-primary font-label-sm text-xs font-bold shrink-0 mt-0.5">
                        Q
                      </span>
                      <div className="flex flex-col gap-1 min-w-0">
                        <h3 className="font-title-md text-title-md sm:text-base font-bold text-primary leading-snug">
                          {item.question}
                        </h3>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Asked by {item.askedBy || "Customer"}
                          {answeredDate ? ` • Answered ${answeredDate}` : ""}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                        isOpen
                          ? "bg-primary text-on-primary rotate-180"
                          : "bg-surface-container-low text-on-surface-variant"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px] leading-none">
                        expand_more
                      </span>
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-outline-variant/10">
                      <div className="pt-3.5 flex items-start gap-3">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-secondary-fixed/35 text-secondary font-label-sm text-xs font-bold shrink-0 mt-0.5">
                          A
                        </span>
                        <div className="flex flex-col gap-2 min-w-0">
                          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">
                            {item.answer}
                          </p>
                          <span className="font-label-sm text-label-sm text-secondary font-semibold">
                            {storeTeamLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Load More Pagination + Help Concierge Link */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div>
            {!isLast && !searchQuery.trim() && (
              <button
                type="button"
                onClick={loadMoreQuestions}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-primary font-label-md text-label-md font-semibold hover:border-primary/50 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>
                  {isLoadingMore ? "Loading more..." : "Load more questions"}
                </span>
                <span className="material-symbols-outlined text-[18px] leading-none">
                  expand_more
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-center sm:text-right">
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Need help with an order or delivery?
            </span>
            <button
              type="button"
              onClick={() => navigate("/help")}
              className="inline-flex items-center gap-1.5 font-label-md text-label-md font-bold text-secondary hover:text-primary transition-colors cursor-pointer"
            >
              <span>Visit Help &amp; Concierge</span>
              <span className="material-symbols-outlined text-[16px] leading-none">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
