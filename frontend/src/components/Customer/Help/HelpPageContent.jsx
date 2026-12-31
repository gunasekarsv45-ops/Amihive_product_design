import React, { useState, useMemo, useCallback } from "react";
import { useHelp } from "../../../context/HelpContext";
import { useAuth } from "../../../context/AuthContext";
import { FAQS_DATA } from "./HelpShared";
import HelpBreadcrumb from "./HelpBreadcrumb";
import HelpQuickTiles from "./HelpQuickTiles";
import HelpCategorySidebar from "./HelpCategorySidebar";
import HelpFaqAccordion from "./HelpFaqAccordion";
import HelpConciergeForm from "./HelpConciergeForm";

export default function HelpPageContent({ onNavigate }) {
  const { faqs, storeInfo, submitInquiry, inquirySubmitting } = useHelp();
  const { currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openFaqId, setOpenFaqId] = useState("faq-1");

  // Contact form state
  const [contactSubject, setContactSubject] = useState("order");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactOrder, setContactOrder] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState("");

  // Pre-fill user details from the signed-in user (loaded from the API, not storage).
  // Only fills empty fields so anything the visitor already typed is kept.
  React.useEffect(() => {
    if (!currentUser) return;
    if (currentUser.name) setContactName((prev) => prev || currentUser.name);
    if (currentUser.email) setContactEmail((prev) => prev || currentUser.email);
  }, [currentUser]);

  const activeFaqs = Array.isArray(faqs) && faqs.length > 0 ? faqs : FAQS_DATA;

  const filteredFaqs = useMemo(() => {
    return activeFaqs.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeFaqs, selectedCategory, searchQuery]);

  // Build per-category counts
  const categoryCountMap = useMemo(() => {
    const map = { all: activeFaqs.length };
    activeFaqs.forEach((f) => {
      map[f.category] = (map[f.category] || 0) + 1;
    });
    return map;
  }, [activeFaqs]);

  const toggleFaq = useCallback((id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  }, []);

  const scrollToForm = useCallback(() => {
    const el = document.getElementById("concierge-form");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;

    const payload = {
      name: contactName.trim(),
      email: contactEmail.trim(),
      subject: contactSubject,
      orderId: contactOrder.trim() || null,
      message: contactMessage.trim(),
    };

    submitInquiry(payload)
      .then((res) => {
        const ticketNum = res?.data?.ticketNumber || res?.ticketNumber;
        const msg = ticketNum
          ? `Your inquiry has been registered (Ticket #${ticketNum}). Our concierge will contact you shortly.`
          : res?.message || "Your inquiry has been registered with our concierge.";
        setSubmitFeedback(msg);
        setFormSubmitted(true);
      })
      .catch((err) => {
        setSubmitFeedback(err?.message || "Failed to submit inquiry. Please try again.");
        setFormSubmitted(true);
      })
      .finally(() => {
        setTimeout(() => {
          setContactOrder("");
          setContactMessage("");
        }, 3000);
      });
  };

  return (
    <main id="main-content" className="w-full pt-[96px] sm:pt-[108px] pb-0">
      {/* Breadcrumb */}
      <HelpBreadcrumb
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Quick Action Tiles */}
      <HelpQuickTiles
        onSelectCategory={setSelectedCategory}
        onScrollToForm={scrollToForm}
      />

      {/* Main FAQ Content: Sidebar + Accordion */}
      <section
        id="faq-accordion"
        className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mt-12 sm:mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Category Sidebar */}
          <HelpCategorySidebar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            allFaqsCount={activeFaqs.length}
            categoryCountMap={categoryCountMap}
            storeInfo={storeInfo}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          {/* Right: FAQ Accordion */}
          <HelpFaqAccordion
            faqs={filteredFaqs}
            openFaqId={openFaqId}
            onToggle={toggleFaq}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onResetFilter={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
          />
        </div>
      </section>

      {/* Concierge Direct Inquiry Form */}
      <HelpConciergeForm
        contactName={contactName}
        setContactName={setContactName}
        contactEmail={contactEmail}
        setContactEmail={setContactEmail}
        contactSubject={contactSubject}
        setContactSubject={setContactSubject}
        contactOrder={contactOrder}
        setContactOrder={setContactOrder}
        contactMessage={contactMessage}
        setContactMessage={setContactMessage}
        formSubmitted={formSubmitted}
        setFormSubmitted={setFormSubmitted}
        submitFeedback={submitFeedback}
        inquirySubmitting={inquirySubmitting}
        onSubmit={handleContactSubmit}
      />

      {/* Padding to footer */}
      <div className="pb-16 sm:pb-20" />
    </main>
  );
}