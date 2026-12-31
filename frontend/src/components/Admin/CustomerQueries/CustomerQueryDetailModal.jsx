import React, { useState, useMemo } from "react";
import {
  FiClock,
  FiCopy,
  FiCornerDownRight,
  FiMail,
  FiMessageSquare,
  FiSend,
  FiTrash2,
  FiUser,
  FiX,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import QueryCautionModal from "./QueryCautionModal";
import { useAdminSupport } from "../../../context/AdminSupportContext";
import {
  StatusPill,
  PriorityPill,
  formatRelativeTime,
  getInitials,
  CANNED_REPLIES,
  STAFF_CHOICES,
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
} from "./CustomerQueriesShared";

export default function CustomerQueryDetailModal() {
  const {
    selectedTicket,
    isDetailOpen,
    closeTicketDetail,
    updateStatus,
    updatePriority,
    assignTicket,
    sendReply,
    deleteTicket,
    staffUsers = [],
    actionLoading,
  } = useAdminSupport();

  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState("RESOLVED");
  const [copied, setCopied] = useState(false);
  const [cautionOpen, setCautionOpen] = useState(false);

  const t = selectedTicket;
  const replies = t?.replies || [];

  const staffDropdownOptions = useMemo(() => {
    if (!Array.isArray(staffUsers) || staffUsers.length === 0) {
      return STAFF_CHOICES.map((name) => ({ value: name, label: name }));
    }
    return [
      { value: "", label: "Unassigned" },
      ...staffUsers.map((u) => ({
        value: u.id,
        label: `${u.name || u.email}${u.role ? ` (${u.role})` : ""}`,
      })),
    ];
  }, [staffUsers]);

  if (!isDetailOpen || !selectedTicket) return null;

  const handleCopyOrderId = () => {
    if (!t.orderId) return;
    navigator.clipboard?.writeText(t.orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    sendReply(t.id, replyText, replyStatus);
    setReplyText("");
  };

  const applyCanned = (item) => {
    setReplyText(item.text);
    if (item.nextStatus) setReplyStatus(item.nextStatus);
  };

  const handleConfirmDelete = () => {
    deleteTicket(t.id);
    setCautionOpen(false);
  };

  const validStatuses = STATUS_OPTIONS.filter((s) => s !== "All Statuses").map((s) =>
    s.toUpperCase().replace(/\s+/g, "_")
  );
  const validPriorities = PRIORITY_OPTIONS.filter((p) => p !== "All Priorities").map((p) =>
    p.toUpperCase()
  );

  return (
    <>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#191b23]/60 backdrop-blur-[4px] animate-fade-in font-['Manrope',system-ui,sans-serif]">
        <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-[16px] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-[#ededf8] flex flex-col overflow-hidden relative">
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#ededf8] bg-[#faf8ff] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#eff6ff] text-[#0056c3] border border-[#dbeafe] flex items-center justify-center font-extrabold text-sm shrink-0">
                {getInitials(t.fullName)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-black">
                    {t.ticketNumber || `#AMI-${t.id}`}
                  </span>
                  <StatusPill status={t.status} />
                  <PriorityPill priority={t.priority} />
                </div>
                <h2 className="text-sm font-extrabold text-black m-0">
                  {t.fullName || "Patron Customer"}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCautionOpen(true)}
                disabled={actionLoading}
                className="h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-black hover:text-red-700 hover:border-red-300 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all"
                title="Delete ticket"
              >
                <FiTrash2 className="text-xs" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={closeTicketDetail}
                className="w-8 h-8 rounded-lg border border-[#c2c6d5] text-[#737785] hover:text-[#191b23] hover:bg-white flex items-center justify-center transition-all cursor-pointer"
              >
                <FiX className="text-sm" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            {/* Ticket Metadata Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#faf8ff] border border-[#ededf8] text-xs">
              <div>
                <span className="text-[10.5px] font-bold text-black uppercase tracking-wider block mb-0.5">
                  Email Address
                </span>
                <a
                  href={`mailto:${t.email}`}
                  className="font-bold text-[#0056c3] hover:underline truncate block"
                  title={t.email}
                >
                  {t.email || "—"}
                </a>
              </div>

              <div>
                <span className="text-[10.5px] font-bold text-black uppercase tracking-wider block mb-0.5">
                  Order Manifest ID
                </span>
                {t.orderId ? (
                  <button
                    type="button"
                    onClick={handleCopyOrderId}
                    className="font-mono text-xs font-extrabold text-black hover:text-[#0056c3] flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                  >
                    <span>{t.orderId}</span>
                    <FiCopy className="text-xs text-black" />
                    {copied && <span className="text-[10px] text-[#16a34a]">Copied!</span>}
                  </button>
                ) : (
                  <span className="text-black font-extrabold">None</span>
                )}
              </div>

              <div>
                <span className="text-[10.5px] font-bold text-black uppercase tracking-wider block mb-0.5">
                  Topic Category
                </span>
                <span className="font-extrabold text-black">
                  {t.category || "General Enquiry"}
                </span>
              </div>

              <div>
                <span className="text-[10.5px] font-bold text-black uppercase tracking-wider block mb-0.5">
                  Received Date
                </span>
                <span className="text-black font-bold">
                  {new Date(t.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            {/* Quick Status / Priority / Assignee Controls Using MasterDropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-[#ededf8] bg-white">
              <div>
                <label className="block text-[10.5px] font-extrabold uppercase text-black mb-1">
                  Status
                </label>
                <MasterDropdown
                  options={validStatuses}
                  value={String(t.status || "OPEN").toUpperCase()}
                  onChange={(val) => updateStatus(t.id, val)}
                  fullWidth
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold uppercase text-black mb-1">
                  Priority
                </label>
                <MasterDropdown
                  options={validPriorities}
                  value={String(t.priority || "MEDIUM").toUpperCase()}
                  onChange={(val) => updatePriority(t.id, val)}
                  fullWidth
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold uppercase text-black mb-1">
                  Assigned Concierge
                </label>
                <MasterDropdown
                  options={staffDropdownOptions}
                  value={
                    staffUsers.some((u) => String(u.id) === String(t.assignedToId))
                      ? Number(t.assignedToId)
                      : t.assignedTo || "Unassigned"
                  }
                  placeholder={
                    t.assignedTo && t.assignedTo !== "Unassigned"
                      ? t.assignedTo
                      : "Select staff member"
                  }
                  onChange={(val) => {
                    if (!val) return;
                    const isNum = !isNaN(Number(val));
                    if (isNum) {
                      const chosen = staffUsers.find((u) => String(u.id) === String(val));
                      const staffName = chosen ? chosen.name || chosen.email : `Staff #${val}`;
                      assignTicket(t.id, Number(val), staffName);
                    } else {
                      assignTicket(t.id, val, val);
                    }
                  }}
                  fullWidth
                />
              </div>
            </div>

            {/* Original Inquiry Message */}
            <div className="p-4 rounded-xl bg-white border border-[#ededf8] shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold text-[#0056c3] uppercase tracking-wider">
                  Original Patron Inquiry
                </span>
                <span className="text-[11px] text-black font-bold">
                  {formatRelativeTime(t.createdAt)}
                </span>
              </div>
              <p className="text-xs text-black leading-relaxed whitespace-pre-wrap font-semibold m-0">
                {t.message || "No inquiry message provided."}
              </p>
            </div>

            {/* Thread Replies */}
            {replies.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-black">
                  Concierge Conversation Thread ({replies.length})
                </span>
                {replies.map((r, i) => (
                  <div
                    key={r.id || i}
                    className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#ededf8] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-[#0056c3] flex items-center gap-1.5">
                        <FiCornerDownRight className="text-xs" />
                        {r.sender || "Watchmaker Concierge"}
                      </span>
                      <span className="text-[10.5px] text-black font-bold">
                        {formatRelativeTime(r.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-black leading-relaxed m-0 whitespace-pre-wrap font-semibold">
                      {r.message}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Canned Responses */}
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-black block mb-2">
                Quick Concierge Templates (Click to Insert)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CANNED_REPLIES.map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => applyCanned(c)}
                    className="px-2.5 py-1 rounded-lg border border-[#c2c6d5] bg-white text-[11px] font-bold text-black hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#eff6ff] transition-all cursor-pointer"
                  >
                    + {c.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Reply Composer Form */}
            <form onSubmit={handleSendReply} className="flex flex-col gap-2.5 pt-2 border-t border-[#ededf8]">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-black">
                Dispatch Concierge Response
              </label>
              <textarea
                rows={3}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Draft your reply to the customer patron..."
                className="w-full p-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-semibold text-black outline-none transition-all focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 leading-relaxed"
              />

              <div className="flex items-center justify-between flex-wrap gap-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-black font-extrabold">Set Status After Sending:</span>
                  <MasterDropdown
                    options={[
                      { label: "Keep In Progress", value: "IN_PROGRESS" },
                      { label: "Mark as Resolved", value: "RESOLVED" },
                      { label: "Mark as Closed", value: "CLOSED" },
                    ]}
                    value={replyStatus}
                    onChange={setReplyStatus}
                    compact
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading || !replyText.trim()}
                  className="h-9 px-4 rounded-lg bg-[#FD661D] hover:bg-[#e05514] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_4px_12px_rgba(253,102,29,0.3)] transition-all cursor-pointer disabled:opacity-50"
                >
                  <FiSend className="text-xs" />
                  <span>{actionLoading ? "Sending..." : "Dispatch Reply"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Caution Delete Modal */}
      <QueryCautionModal
        isOpen={cautionOpen}
        onClose={() => setCautionOpen(false)}
        onConfirm={handleConfirmDelete}
        target={t}
        actionLoading={actionLoading}
      />
    </>
  );
}
