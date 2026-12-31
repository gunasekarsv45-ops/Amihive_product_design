import React, { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiUsers, FiDownload } from "react-icons/fi";

export default function CustomerRecentSignupsModal({
  onClose,
  signups = [],
  onLoadMore,
  toast = () => {},
}) {
  useEffect(() => {
    if (onLoadMore) {
      onLoadMore(50);
    }
  }, [onLoadMore]);

  // Calculate new signups today
  const newTodayCount = useMemo(() => {
    const today = new Date().toDateString();
    return signups.filter((s) => {
      const rawDate = s[6] || s.joined;
      if (!rawDate) return false;
      try {
        return new Date(rawDate).toDateString() === today;
      } catch {
        return false;
      }
    }).length;
  }, [signups]);

  const exportSignupsCSV = () => {
    if (signups.length === 0) {
      toast("No signups to export.");
      return;
    }

    const rows = [
      ["ID", "Name", "Email", "Phone", "Joined"],
      ...signups.map((s) => {
        const name = s.name || s[0] || "";
        const email = s.email || s[1] || "";
        const id = s.id || s[4] || "";
        const phone = s.phone || s[5] || "";
        const joined = s.joined || s[6] || s[2] || "";
        return [id, name, email, phone, joined];
      }),
    ];

    const csvContent = rows
      .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "recent_signups.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast(`Exported ${signups.length} signup records.`);
  };

  return (
    <div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[130] grid place-items-center p-4 max-[650px]:p-[12px_10px] font-['Manrope',system-ui,sans-serif]"
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-[14px] w-[95%] max-w-[640px] max-[650px]:w-[calc(100vw-20px)] p-6 max-[650px]:p-4 max-h-[88vh] flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.2)] overflow-hidden box-border"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-[#ededf8] pb-3">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#191b23] m-0">
              Recent Signups
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium">
              Showing {signups.length} newly registered customer account{signups.length === 1 ? "" : "s"}
            </p>
          </div>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] text-[#667085] hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 active:scale-105 grid place-items-center cursor-pointer p-0 transition-all duration-200"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Quick summary metrics */}
        <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-2.5 my-3.5">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase tracking-[0.02em]">
              Total Loaded Signups
            </span>
            <strong className="block text-[16px] text-[#191b23] mt-0.5 font-extrabold">
              {signups.length} User{signups.length === 1 ? "" : "s"}
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase tracking-[0.02em]">
              New Today
            </span>
            <strong className="block text-[16px] text-[#16a34a] mt-0.5 font-extrabold">
              {newTodayCount} New Registrations
            </strong>
          </div>
        </div>

        {/* Signups List */}
        <div className="flex-1 overflow-y-auto grid gap-2.5 pr-1.5 max-h-[380px]">
          {signups.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-center text-[#667085]">
              <FiUsers size={28} className="text-[#a0aec0]" />
              <p className="text-xs font-semibold m-0">No recent customer registrations found.</p>
            </div>
          ) : (
            signups.map((s, idx) => {
              const name = s.name || s[0] || "User";
              const email = s.email || s[1] || "";
              const time = s.time || s[2] || "Recently";
              const initials =
                s.initials ||
                s[3] ||
                name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
              const phone = s.phone || s[5] || "";

              return (
                <div
                  key={email || idx}
                  className="flex items-center gap-3.5 p-3 border border-[#ededf8] rounded-[10px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all duration-200"
                >
                  <div className="w-[42px] h-[42px] rounded-[10px] bg-[#e7efff] border border-[#c2c6d5] text-[#004094] grid place-items-center text-[13.5px] font-extrabold shrink-0">
                    {initials}
                  </div>

                  <div className="flex-1 min-w-0">
                    <strong className="text-[13.5px] font-bold text-[#191b23] block">{name}</strong>
                    <div className="flex gap-2 mt-1 flex-wrap text-[11.5px] text-[#667085]">
                      <span>{email || "No email"}</span>
                      {phone && <span>· {phone}</span>}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-[11.5px] font-semibold text-[#191b23]">{time}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center mt-4.5 pt-3.5 border-t border-[#ededf8] flex-wrap gap-2">
          <button
            type="button"
            onClick={exportSignupsCSV}
            className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer transition-colors"
          >
            <FiDownload /> Export CSV
          </button>
          <button
            type="button"
            className="h-9 rounded-lg px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer border-0 bg-[#0056c3] hover:bg-[#00449d] text-white transition-colors"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
