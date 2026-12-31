import React from "react";
import { motion } from "framer-motion";
import { FiX, FiTag, FiClock, FiActivity } from "react-icons/fi";

const activityToneClasses = {
  orange: "bg-[#fff0e3] text-[#fd661d] border border-[#ffe3cb]",
  red: "bg-[#ffe8e9] text-[#e5484d] border border-[#ffd4d6]",
  blue: "bg-[#e7efff] text-[#0056c3] border border-[#d2e3ff]",
  cyan: "bg-[#e5f8fb] text-[#0793b2] border border-[#c9eff5]",
};

export default function RecentCouponActivityModal({
  onClose,
  toast,
  activities = [],
}) {
  const hasItems = Array.isArray(activities) && activities.length > 0;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(640px,100%)] max-h-[90vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] border border-[#dfe4ef] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
          <div>
            <h2 className="text-[18px] max-md:text-[16px] font-extrabold text-[#10172f] m-0">
              Recent Coupon Activity
            </h2>
            <p className="text-xs text-[#667085] mt-1 font-medium">
              Chronological feed of coupon activation and expiration dates
            </p>
          </div>
          <button
            className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 mb-3.5">
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="block text-[10.5px] font-bold text-[#667085] uppercase">Logged Events</span>
            <strong className="block text-[16px] font-extrabold text-[#10172f] mt-[3px]">
              {activities.length} Events
            </strong>
          </div>
          <div
            className="p-2.5 rounded-lg border"
            style={{ background: "#f3fbf6", borderColor: "#d4f3e1" }}
          >
            <span className="block text-[10.5px] font-bold uppercase text-[#16a34a]">Feed Type</span>
            <strong className="block text-[16px] font-extrabold mt-[3px] text-[#16a34a]">
              Lifecycle
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="block text-[10.5px] font-bold uppercase text-[#0056c3]">Sync Mode</span>
            <strong className="block text-[16px] font-extrabold mt-[3px] text-[#0056c3]">Live Feed</strong>
          </div>
        </div>

        {hasItems ? (
          <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
            {activities.map((item, i) => {
              const Icon = item.icon || FiTag;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
                >
                  <div
                    className={`w-8 h-8 rounded-lg grid place-items-center text-[14px] shrink-0 ${
                      activityToneClasses[item.tone] || activityToneClasses.blue
                    }`}
                  >
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <strong className="text-[13px] font-extrabold text-[#10172f]">
                        {item.title}
                      </strong>
                      <span className="text-[11px] text-[#667085] font-semibold">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#424753] m-[3px_0_0] leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 px-4 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#667085] grid place-items-center mx-auto mb-3">
              <FiActivity size={22} />
            </div>
            <strong className="block text-sm text-[#10172f]">No Recent Activity</strong>
            <p className="text-xs text-[#667085] mt-1 max-w-[280px] mx-auto">
              Coupon activation and expiration lifecycle events will be listed here.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#ededf8] mt-3.5 flex-wrap">
          <span className="text-[11.5px] text-[#0056c3] font-semibold flex items-center gap-1.5">
            <span className="w-[7px] h-[7px] rounded-full bg-[#0056c3] inline-block" />
            Lifecycle events derived from coupon activation & expiration dates
          </span>
          <button
            className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-extrabold cursor-pointer hover:bg-[#f3f3fe] transition-colors"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
