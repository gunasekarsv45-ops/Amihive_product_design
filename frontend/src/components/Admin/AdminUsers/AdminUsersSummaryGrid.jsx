import React from "react";
import { FiPieChart, FiActivity } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";
import { roleDistribution, recentActivity } from "./AdminUsersShared";

export default function AdminUsersSummaryGrid({
  loading = false,
  roles = roleDistribution,
  activities = recentActivity,
  onViewAllRoles,
  onViewAllActivity,
}) {
  const hasRoles = roles && roles.length > 0;
  const hasActivities = activities && activities.length > 0;

  const totalUsers = React.useMemo(() => {
    if (!hasRoles) return "0";
    return String(
      roles.reduce((acc, r) => {
        const match = String(r.value || "").match(/^(\d+)/);
        return acc + (match ? parseInt(match[1], 10) : 0);
      }, 0)
    );
  }, [roles, hasRoles]);

  return (
    <section className="grid grid-cols-1 min-[1201px]:grid-cols-3 gap-3.5 mb-4">
      {/* User Role Distribution */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">User Role Distribution</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
            onClick={onViewAllRoles}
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
        ) : !hasRoles ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiPieChart size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No role distribution recorded
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              User role statistics will appear once administrators are provisioned.
            </span>
          </div>
        ) : (
          <MasterPieChart
            shape="circle"
            centerTitle="TOTAL"
            centerValue={totalUsers}
            data={roles.map((item) => [item.label, item.value, item.color])}
          />
        )}
      </section>

      {/* Recent Activity */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Recent Activity</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-xs font-bold cursor-pointer hover:underline"
            onClick={onViewAllActivity}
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
                  <div className="skeleton-shimmer w-[70px] h-3 rounded" />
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
              No recent activity logged
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Security and administrative events will appear here.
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
              };
              const iconTone = toneStyles[a.tone] || "bg-[#f0f2f7] text-[#566178]";
              return (
                <div className="grid grid-cols-[32px_1fr_auto] gap-2.5 items-center py-2.5 border-b border-[#ededf8] last:border-b-0" key={a.id}>
                  <span className={`w-8 h-8 rounded-full grid place-items-center text-sm ${iconTone}`}>
                    <Icon />
                  </span>
                  <div>
                    <strong className="block text-xs font-bold text-[#191b23]">{a.title}</strong>
                    <span className="block mt-0.5 text-[#424753] text-[10.5px] font-medium">{a.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Security Overview */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Security Overview</h3>
        </div>
        <div className="flex flex-col gap-2.5 mt-2.5">
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <div className="text-[11px] text-[#424753] font-medium">2-Factor Authentication</div>
            <strong className="block mt-0.5 text-[13px] font-bold text-[#0b6b1d]">
              Enforced (100%)
            </strong>
          </div>
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <div className="text-[11px] text-[#424753] font-medium">Password Expiry Policy</div>
            <strong className="block mt-0.5 text-[13px] font-bold text-[#0056c3]">
              Every 90 Days
            </strong>
          </div>
        </div>
      </section>
    </section>
  );
}
