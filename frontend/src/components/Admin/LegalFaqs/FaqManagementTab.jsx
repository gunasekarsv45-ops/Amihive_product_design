import React, { useState, useMemo } from "react";
import {
  FiCompass,
  FiCreditCard,
  FiEdit2,
  FiEye,
  FiHelpCircle,
  FiPackage,
  FiPlus,
  FiRotateCcw,
  FiSearch,
  FiShield,
  FiStar,
  FiTool,
  FiTrash2,
  FiTruck,
  FiX,
} from "react-icons/fi";
import { useAdminLegalFaqs } from "../../../context/AdminLegalFaqContext";

const FAQ_CATEGORIES = [
  { id: "all", label: "All Topics", icon: FiCompass },
  { id: "orders", label: "Orders & Tracking", icon: FiPackage },
  { id: "shipping", label: "Shipping & Delivery", icon: FiTruck },
  { id: "returns", label: "Returns & Vault Warranty", icon: FiRotateCcw },
  { id: "authenticity", label: "Authenticity & Calibre", icon: FiShield },
  { id: "payments", label: "Payments & Invoicing", icon: FiCreditCard },
  { id: "service", label: "Service & Maintenance", icon: FiTool },
];

export default function FaqManagementTab() {
  const {
    faqs,
    addFaq,
    updateFaq,
    deleteFaq,
    togglePopularFaq,
  } = useAdminLegalFaqs();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [editingFaq, setEditingFaq] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [previewFaqId, setPreviewFaqId] = useState(null);

  // Form State for Add / Edit
  const [formCategory, setFormCategory] = useState("orders");
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [formPopular, setFormPopular] = useState(false);

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter((item) => {
      const matchCat =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        item.question?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [faqs, selectedCategory, searchQuery]);

  const openAddModal = () => {
    setFormCategory(selectedCategory === "all" ? "orders" : selectedCategory);
    setFormQuestion("");
    setFormAnswer("");
    setFormPopular(false);
    setEditingFaq(null);
    setModalMode("add");
  };

  const openEditModal = (item) => {
    setEditingFaq(item);
    setFormCategory(item.category || "orders");
    setFormQuestion(item.question || "");
    setFormAnswer(item.answer || "");
    setFormPopular(Boolean(item.popular));
    setModalMode("edit");
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!formQuestion.trim() || !formAnswer.trim()) return;

    if (modalMode === "add") {
      const newFaq = {
        id: `faq-${Date.now()}`,
        category: formCategory,
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        popular: formPopular,
      };
      addFaq(newFaq);
    } else if (modalMode === "edit" && editingFaq) {
      updateFaq(editingFaq.id, {
        category: formCategory,
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        popular: formPopular,
      });
    }
    setModalMode(null);
    setEditingFaq(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteId) return;
    deleteFaq(deleteId);
    setDeleteId(null);
  };

  const getCategoryLabel = (catId) => {
    const found = FAQ_CATEGORIES.find((c) => c.id === catId);
    return found ? found.label : catId;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Search Bar & Action Filter Card */}
      <div className="bg-white p-4 sm:p-5 rounded-[14px] border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex flex-col gap-4">
        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FAQ_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count =
              cat.id === "all"
                ? faqs.length
                : faqs.filter((f) => f.category === cat.id).length;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] text-xs font-bold whitespace-nowrap transition-all duration-180 cursor-pointer border ${
                  isActive
                    ? "bg-[#0056c3] text-white border-[#0056c3] shadow-[0_4px_10px_rgba(0,86,195,0.25)]"
                    : "bg-white text-[#424753] border-[#c2c6d5] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                }`}
              >
                <Icon className="text-sm shrink-0" />
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10.5px] font-extrabold ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-[#e3e1e8] text-[#191b23]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input & Add FAQ Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e3e1e8]">
          <div className="relative flex-1 min-w-[260px] max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737785] text-sm" />
            <input
              type="text"
              placeholder="Search question, keyword, or answer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[42px] pl-9 pr-8 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-medium text-[#191b23] placeholder-[#737785] focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737785] hover:text-[#191b23] cursor-pointer"
              >
                <FiX className="text-xs" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#737785]">
              Showing {filteredFaqs.length} of {faqs.length} FAQs
            </span>
            <button
              type="button"
              onClick={openAddModal}
              className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] whitespace-nowrap"
            >
              <FiPlus className="text-base" />
              <span>Add FAQ</span>
            </button>
          </div>
        </div>
      </div>

      {/* FAQs Cards List */}
      {filteredFaqs.length === 0 ? (
        <div className="p-12 text-center rounded-[14px] bg-white border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#eff6ff] text-[#0056c3] flex items-center justify-center text-xl mb-3">
            <FiHelpCircle />
          </div>
          <h3 className="text-base font-bold text-[#191b23]">No FAQs Found</h3>
          <p className="text-xs text-[#737785] mt-1 max-w-sm mx-auto">
            No questions match your filter or search criteria.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 h-[38px] px-4 rounded-[10px] bg-[#0056c3] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#004094] cursor-pointer shadow-xs"
          >
            <FiPlus /> Add First FAQ in this Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredFaqs.map((faq, index) => {
            const isPreviewOpen = previewFaqId === faq.id;

            return (
              <div
                key={faq.id || index}
                className="bg-white rounded-[14px] border border-[#e3e1e8] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] transition-all hover:border-[#0056c3]/40 flex flex-col gap-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-[#eff6ff] text-[#0056c3] border border-[#dbeafe]">
                        {getCategoryLabel(faq.category)}
                      </span>
                      {faq.popular && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#fff7ed] text-[#ea580c] border border-[#ffedd5] flex items-center gap-1">
                          <FiStar className="text-[10px] fill-[#ea580c]" /> Popular
                        </span>
                      )}
                    </div>
                    <h3 className="text-[15px] font-bold text-[#191b23] leading-snug">
                      {faq.question}
                    </h3>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePopularFaq(faq.id)}
                      className={`p-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        faq.popular
                          ? "text-[#ea580c] hover:bg-[#fff7ed]"
                          : "text-[#737785] hover:bg-[#f3f3fe] hover:text-[#0056c3]"
                      }`}
                      title={faq.popular ? "Remove Popular Badge" : "Mark as Popular"}
                    >
                      <FiStar className={faq.popular ? "fill-[#ea580c]" : ""} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewFaqId(isPreviewOpen ? null : faq.id)}
                      className={`p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        isPreviewOpen
                          ? "bg-[#0056c3] text-white"
                          : "text-[#0056c3] hover:bg-[#eff6ff]"
                      }`}
                      title="Toggle Customer Accordion Preview"
                    >
                      <FiEye />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(faq)}
                      className="p-2 rounded-lg text-xs text-[#0056c3] hover:bg-[#eff6ff] cursor-pointer transition-colors"
                      title="Edit FAQ"
                    >
                      <FiEdit2 />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(faq.id)}
                      className="p-2 rounded-lg text-xs text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                      title="Delete FAQ"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                {/* Answer Preview */}
                <p className="text-[13px] text-[#424753] leading-relaxed bg-[#faf8ff] p-3.5 rounded-[10px] border border-[#e3e1e8]">
                  {faq.answer}
                </p>

                {/* Customer Surface Live Accordion Preview */}
                {isPreviewOpen && (
                  <div className="mt-1 p-4 rounded-[10px] bg-[#f0fdf4] border border-[#bbf7d0] animate-fade-in">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#15803d] uppercase tracking-wider mb-2">
                      <span>Customer Accordion Preview (/help)</span>
                      <span className="text-[#15803d]">Live Component View</span>
                    </div>
                    <details open className="group">
                      <summary className="list-none flex items-center justify-between font-bold text-sm text-[#191b23] cursor-pointer">
                        <span>{faq.question}</span>
                        <span className="text-xs text-[#737785]">▼</span>
                      </summary>
                      <div className="mt-2 text-xs text-[#424753] leading-relaxed border-t border-[#bbf7d0]/60 pt-2">
                        {faq.answer}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit FAQ Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-[9999] bg-[#191b23]/55 backdrop-blur-[4px] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-[16px] shadow-2xl border border-[#e3e1e8] overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#e3e1e8] flex items-center justify-between bg-[#faf8ff]">
              <div>
                <h3 className="text-base font-extrabold text-[#191b23]">
                  {modalMode === "add" ? "Add New FAQ" : "Edit Frequently Asked Question"}
                </h3>
                <p className="text-xs text-[#737785] mt-0.5">
                  Synchronizes with customer Help Center catalog
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="inline-flex items-center justify-center p-1.5 rounded-[8px] text-[#737785] hover:bg-[#e3e1e8] hover:text-[#191b23] cursor-pointer"
              >
                <FiX className="text-base" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 flex flex-col gap-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1.5">
                  Topic Category *
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full h-[42px] px-3.5 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-semibold text-[#191b23] focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                >
                  {FAQ_CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1.5">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How do I request an insured return?"
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  className="w-full h-[42px] px-3.5 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-medium text-[#191b23] focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1.5">
                  Answer / Guidance *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide precise customer instructions and details..."
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                  className="w-full p-3.5 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-medium text-[#191b23] focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 resize-y"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#faf8ff] border border-[#e3e1e8]">
                <div>
                  <strong className="text-xs font-bold text-[#191b23] block">
                    Mark as Popular Question
                  </strong>
                  <span className="text-[11px] text-[#737785]">
                    Popular questions appear at the top of customer search
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formPopular}
                  onChange={(e) => setFormPopular(e.target.checked)}
                  className="w-4 h-4 accent-[#0056c3] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#e3e1e8] mt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="h-[38px] px-4 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-5 rounded-[10px] bg-[#0056c3] hover:bg-[#004094] text-white text-xs font-bold shadow-[0_4px_10px_rgba(0,86,195,0.25)] cursor-pointer"
                >
                  {modalMode === "add" ? "Create FAQ" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div
          className="fixed inset-0 z-[9999] bg-[#191b23]/55 backdrop-blur-[4px] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[16px] shadow-2xl border border-red-200 p-6 flex flex-col gap-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xl">
              <FiTrash2 />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#191b23]">
                Delete this Question?
              </h3>
              <p className="text-xs text-[#737785] mt-1">
                This FAQ will be removed from customer help search and catalog.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="h-[38px] px-4 rounded-[10px] border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="h-[38px] px-5 rounded-[10px] bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                Delete FAQ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
