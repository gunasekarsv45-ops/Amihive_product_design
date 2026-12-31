import React from "react";
import {
  FiEdit2,
  FiCheck,
  FiAlertCircle,
  FiTruck,
  FiHelpCircle,
} from "react-icons/fi";
import { topReturnReasons } from "./ReturnsShared";

export default function ReturnBottomSections({
  policy,
  loading = false,
  onOpenPolicyModal,
  reasons = topReturnReasons,
}) {
  const hasPolicyData =
    Boolean(policy) &&
    Boolean(
      policy.windowDays ||
        policy.windowDesc ||
        policy.condition ||
        policy.packaging ||
        policy.exceptions ||
        policy.reversePickup
    );

  return (
    <section className="grid grid-cols-[1.15fr_1fr] gap-4 mt-[18px] max-[900px]:grid-cols-1 max-[650px]:gap-3">
      {/* Card 1: Return Policy */}
      <article className="bg-white border border-[#c2c6d5] rounded-xl p-[18px_20px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3.5 max-[650px]:gap-2.5 max-[650px]:mb-3">
          <div>
            <h3 className="m-0 text-[15px] font-extrabold text-[#191b23] max-[650px]:text-[14px]">Return Policy</h3>
            <p className="mt-[3px] text-xs text-[#667085] font-medium max-[650px]:text-[11px]">Active store return rules & reviewer guidelines</p>
          </div>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-extrabold p-0 cursor-pointer inline-flex items-center gap-[5px] hover:underline hover:text-[#004094] max-[650px]:py-[5px] max-[650px]:px-2.5 max-[650px]:bg-[#eff6ff] max-[650px]:border max-[650px]:border-[#bfdbfe] max-[650px]:rounded-md max-[650px]:text-[11.5px] max-[650px]:whitespace-nowrap max-[650px]:shrink-0 max-[650px]:gap-1"
            onClick={onOpenPolicyModal}
          >
            <FiEdit2 size={13} /> Edit Policy
          </button>
        </div>
        {loading ? (
          <div className="grid gap-[9px]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white">
                <div className="w-6 h-6 skeleton-shimmer rounded-full shrink-0 mt-px" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="h-3.5 skeleton-shimmer rounded w-36" />
                  <div className="h-2.5 skeleton-shimmer rounded w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : !hasPolicyData ? (
          <div
            style={{
              padding: "28px 16px",
              textAlign: "center",
              background: "#faf8ff",
              borderRadius: "8px",
              border: "1px dashed #c2c6d5",
              margin: "auto 0",
            }}
          >
            <FiHelpCircle
              size={24}
              style={{ color: "#8a90a2", marginBottom: 6 }}
            />
            <p
              style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "#667085",
                margin: 0,
              }}
            >
              No active return policy loaded from server.
            </p>
            <span
              style={{
                fontSize: "11px",
                color: "#8a90a2",
                display: "block",
                marginTop: 4,
              }}
            >
              Click "Edit Policy" to configure or sync with backend.
            </span>
          </div>
        ) : (
          <div className="grid gap-[9px]">
            {policy.windowDays && (
              <div className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all">
                <div className="w-6 h-6 rounded-full bg-[#e3f8e8] text-[#16a34a] grid place-items-center text-[13px] shrink-0 mt-px">
                  <FiCheck />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-[#191b23]">{policy.windowDays} Days Return Window</strong>
                  <span className="block text-[11px] text-[#667085] font-medium mt-0.5">{policy.windowDesc || "Return window from delivery date."}</span>
                </div>
              </div>
            )}
            {policy.condition && (
              <div className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all">
                <div className="w-6 h-6 rounded-full bg-[#e3f8e8] text-[#16a34a] grid place-items-center text-[13px] shrink-0 mt-px">
                  <FiCheck />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-[#191b23]">Condition Requirement</strong>
                  <span className="block text-[11px] text-[#667085] font-medium mt-0.5">{policy.condition}</span>
                </div>
              </div>
            )}
            {policy.packaging && (
              <div className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all">
                <div className="w-6 h-6 rounded-full bg-[#e3f8e8] text-[#16a34a] grid place-items-center text-[13px] shrink-0 mt-px">
                  <FiCheck />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-[#191b23]">Packaging & Labels</strong>
                  <span className="block text-[11px] text-[#667085] font-medium mt-0.5">{policy.packaging}</span>
                </div>
              </div>
            )}
            {policy.exceptions && (
              <div className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all">
                <div className="w-6 h-6 rounded-full grid place-items-center text-[13px] shrink-0 mt-px" style={{ background: "#fff0df", color: "#fd661d" }}>
                  <FiAlertCircle />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-[#191b23]">Non-Returnable Exceptions</strong>
                  <span className="block text-[11px] text-[#667085] font-medium mt-0.5">{policy.exceptions}</span>
                </div>
              </div>
            )}
            {policy.reversePickup && (
              <div className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all">
                <div className="w-6 h-6 rounded-full grid place-items-center text-[13px] shrink-0 mt-px" style={{ background: "#e7efff", color: "#0056c3" }}>
                  <FiTruck />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-[#191b23]">Reverse Logistics SLA</strong>
                  <span className="block text-[11px] text-[#667085] font-medium mt-0.5">{policy.reversePickup}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </article>

      {/* Card 2: Top Return Reasons */}
      <article className="bg-white border border-[#c2c6d5] rounded-xl p-[18px_20px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3.5 max-[650px]:gap-2.5 max-[650px]:mb-3">
          <div>
            <h3 className="m-0 text-[15px] font-extrabold text-[#191b23] max-[650px]:text-[14px]">Top Return Reasons</h3>
            <p className="mt-[3px] text-xs text-[#667085] font-medium max-[650px]:text-[11px]">Breakdown by frequency & volume this period</p>
          </div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 800,
              color: "#0056c3",
              background: "#e7efff",
              padding: "3px 8px",
              borderRadius: "999px",
            }}
          >
            Last 7 Days
          </span>
        </div>
        {loading ? (
          <div className="grid gap-[11px]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="grid gap-[5px]">
                <div className="flex justify-between items-center text-xs">
                  <div className="h-3.5 skeleton-shimmer rounded w-28" />
                  <div className="h-3.5 skeleton-shimmer rounded w-8" />
                </div>
                <div className="h-[7px] w-full skeleton-shimmer rounded-full" />
              </div>
            ))}
          </div>
        ) : reasons.length > 0 ? (
          <>
            <div className="grid gap-[11px]">
              {reasons.map((item) => (
                <div className="grid gap-[5px]" key={item.reason}>
                  <div className="flex justify-between items-center text-xs">
                    <strong className="font-bold text-[#191b23]">
                      {item.reason}{" "}
                      <small
                        style={{
                          color: "#667085",
                          fontWeight: 500,
                          marginLeft: 4,
                        }}
                      >
                        ({item.count})
                      </small>
                    </strong>
                    <span style={{ color: item.color }}>{item.pct}%</span>
                  </div>
                  <div className="h-[7px] rounded-full bg-[#ededf8] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.pct}%`, background: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {reasons[0] && (
              <div className="mt-3.5 p-[10px_12px] bg-[#f3f3fe] rounded-lg text-[11.5px] font-semibold text-[#004094] flex items-center gap-2">
                <FiHelpCircle size={15} style={{ flexShrink: 0 }} />
                <span>
                  {reasons[0].reason} represents {reasons[0].pct}% of total returns this period.
                </span>
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              padding: "32px 14px",
              textAlign: "center",
              color: "#737785",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            No return reasons recorded for this period
          </div>
        )}
      </article>
    </section>
  );
}
