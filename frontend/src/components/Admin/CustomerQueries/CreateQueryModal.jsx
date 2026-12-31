import React, { useState } from "react";
import { FiCheck, FiPlus, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { useAdminSupport } from "../../../context/AdminSupportContext";
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from "./CustomerQueriesShared";

export default function CreateQueryModal() {
  const { isCreateOpen, setIsCreateOpen, createTicket, actionLoading } =
    useAdminSupport();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("Order Tracking & Delivery");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  if (!isCreateOpen) return null;

  const validCategories = CATEGORY_OPTIONS.filter((c) => c !== "All Categories");
  const validPriorities = PRIORITY_OPTIONS.filter((p) => p !== "All Priorities").map((p) =>
    p.toUpperCase()
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;

    createTicket(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        category,
        orderId: orderId.trim() || "",
        message: message.trim(),
        priority,
        status: "OPEN",
      },
      () => {
        setFullName("");
        setEmail("");
        setOrderId("");
        setMessage("");
      }
    );
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#191b23]/60 backdrop-blur-[4px] animate-fade-in font-['Manrope',system-ui,sans-serif]">
      <div className="bg-white w-full max-w-lg rounded-[16px] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-[#ededf8] overflow-visible flex flex-col relative z-20">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ededf8] bg-[#faf8ff] rounded-t-[16px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#eff6ff] text-[#0056c3] flex items-center justify-center font-bold text-sm">
              <FiPlus />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-black m-0">
                Log Inbound Customer Query
              </h3>
              <p className="text-[11px] text-[#424753] m-0 font-medium">
                Register patron inquiry from email, telephone, or concierge desk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(false)}
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] text-[#737785] hover:text-[#191b23] hover:bg-white flex items-center justify-center transition-all cursor-pointer"
          >
            <FiX className="text-sm" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
              Patron Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Customer Name"
              className="w-full h-9 px-3 rounded-lg border border-[#c2c6d5] bg-[#faf8ff] text-xs font-semibold text-black outline-none transition-all focus:border-[#0056c3] focus:bg-white focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. patron@example.com"
              className="w-full h-9 px-3 rounded-lg border border-[#c2c6d5] bg-[#faf8ff] text-xs font-semibold text-black outline-none transition-all focus:border-[#0056c3] focus:bg-white focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
                Topic Category
              </label>
              <MasterDropdown
                options={validCategories}
                value={category}
                onChange={setCategory}
                fullWidth
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
                Order Reference (Optional)
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. ORD-1002"
                className="w-full h-9 px-3 rounded-lg border border-[#c2c6d5] bg-[#faf8ff] text-xs font-semibold text-black uppercase outline-none transition-all focus:border-[#0056c3] focus:bg-white focus:ring-2 focus:ring-[#0056c3]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
              Priority Urgency
            </label>
            <MasterDropdown
              options={validPriorities}
              value={priority}
              onChange={setPriority}
              fullWidth
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black mb-1">
              Inquiry Query Message *
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe patron inquiry details for concierge resolution..."
              className="w-full p-3 rounded-lg border border-[#c2c6d5] bg-[#faf8ff] text-xs font-medium text-black outline-none transition-all focus:border-[#0056c3] focus:bg-white focus:ring-2 focus:ring-[#0056c3]/15 leading-relaxed"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#ededf8]">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] text-xs font-bold text-black hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="h-9 px-4 rounded-lg bg-[#FD661D] hover:bg-[#e05514] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_4px_12px_rgba(253,102,29,0.3)] transition-all cursor-pointer disabled:opacity-50"
            >
              <FiCheck className="text-xs" />
              <span>{actionLoading ? "Registering..." : "Create Ticket"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
