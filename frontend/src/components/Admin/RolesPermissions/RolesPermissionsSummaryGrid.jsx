import React, { useMemo } from "react";
import { FiPieChart, FiBarChart2, FiActivity } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";
import {
  permissionOverview,
  recentActivities,
  roleUsage,
} from "./RolesPermissionsShared";

export default function RolesPermissionsSummaryGrid({
  loading = false,
  permissions = permissionOverview,
  usages = roleUsage,
  activities = recentActivities,
  onViewAllPermissions,
  onViewAllUsage,
  onViewAllActivities,
}) {
  const hasPermissions = permissions && permissions.length > 0;
  const hasUsages = usages && usages.length > 0;
  const hasActivities = activities && activities.length > 0;

  const totalPermissions = useMemo(() => {
    if (!hasPermissions) return "0";
    return String(
      permissions.reduce((acc, p) => {
        const match = String(p.value || "").match(/^(\d+)/);
        return acc + (match ? parseInt(match[1], 10) : 0);
      }, 0)
    );
  }, [permissions, hasPermissions]);

  const maxUsage = useMemo(() => {
    if (!hasUsages) return 1;
    return Math.max(...usages.map((u) => Number(u.value) || 0), 1);
  }, [usages, hasUsages]);

  return (
    <section className="grid grid-cols-1 min-[1201px]:grid-cols-3 gap-3.5 mb-4">
      {/* Permission Distribution */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Permission Distribution</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
            onClick={onViewAllPermissions}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 w-full">
            <div className="skeleton-shimmer w-[130px] h-[130px] rounded-full" />
            <div className="flex gap-3">
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
              <div className="skeleton-shimmer w-[60px] h-3.5 rounded" />
            </div>
          </div>
        ) : !hasPermissions ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiPieChart size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No permission distribution recorded
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Statistics will display once roles and module permissions are loaded.
            </span>
          </div>
        ) : (
          <MasterPieChart
            shape="circle"
            centerTitle="TOTAL"
            centerValue={totalPermissions}
            data={permissions.map((item) => [item.label, item.value, item.color])}
          />
        )}
      </section>

      {/* Role Usage Distribution */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Role Usage Distribution</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
            onClick={onViewAllUsage}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="flex-1 flex items-end justify-around py-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <div
                  className="skeleton-shimmer w-6 rounded"
                  style={{ height: 40 + (i % 3) * 25 }}
                />
                <div className="skeleton-shimmer w-[30px] h-2.5 rounded" />
              </div>
            ))}
          </div>
        ) : !hasUsages ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiBarChart2 size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No role usage statistics recorded
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Assigned user counts per role will appear here.
            </span>
          </div>
        ) : (
          <div className="flex-1 flex items-end justify-between gap-2 h-36 pt-2 pb-1 px-1">
            {usages.map((item) => (
              <div className="flex flex-col items-center flex-1 min-w-0" key={item.label}>
                <span className="text-[11px] font-extrabold text-[#191b23] mb-1">{item.value}</span>
                <div
                  className="w-full max-w-[28px] rounded-t-md transition-all duration-300"
                  style={{
                    height: `${Math.max(6, ((item.value || 0) / maxUsage) * 90)}px`,
                    background: item.color || "#0056c3",
                  }}
                />
                <span className="text-[10px] font-bold text-[#424753] mt-1.5 truncate max-w-full text-center">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Role Activities */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Recent Role Activities</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
            onClick={onViewAllActivities}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="grid grid-cols-[32px_1fr_auto] gap-2.5 items-center py-2.5 border-b border-[#ededf8] last:border-b-0" key={i}>
                <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                <div className="flex-1 ml-2.5">
                  <div className="skeleton-shimmer w-[110px] h-3.5 rounded mb-1" />
                  <div className="skeleton-shimmer w-20 h-3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : !hasActivities ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiActivity size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No recent role activities logged
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Audit events will populate as roles are modified.
            </span>
          </div>
        ) : (
          <div className="grid">
            {activities.map((a) => {
              const Icon = a.icon || FiActivity;
              const toneStyles = {
                green: "bg-[#def6e5] text-[#138a42]",
                blue: "bg-[#e3edff] text-[#0056c3]",
                orange: "bg-[#fff0d8] text-[#d66c00]",
                red: "bg-[#ffe8eb] text-[#d32f2f]",
              };
              const iconTone = toneStyles[a.tone] || "bg-[#f0f2f7] text-[#566178]";
              return (
                <div className="grid grid-cols-[32px_1fr_auto] gap-2.5 items-center py-2.5 border-b border-[#ededf8] last:border-b-0" key={a.id}>
                  <span className={`w-8 h-8 rounded-full grid place-items-center text-sm ${iconTone}`}>
                    <Icon />
                  </span>
                  <div>
                    <strong className="block text-xs font-bold text-[#191b23]">{a.title}</strong>
                    <span className="block mt-0.5 text-[#424753] text-[10.5px] font-medium">
                      {a.date} {a.by ? `· By ${a.by}` : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
