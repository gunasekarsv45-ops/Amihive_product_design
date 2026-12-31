import React from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiHelpCircle,
  FiInbox,
  FiLayers,
  FiPieChart,
  FiPlus,
  FiShield,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import KpiCard from "../Universal/KpiCard";
import { useAdminSupport } from "../../../context/AdminSupportContext";

export default function CustomerQueriesAnalytics() {
  const { analyticsData, loading, setIsCreateOpen } = useAdminSupport();

  const {
    total = 0,
    openCount = 0,
    inProgressCount = 0,
    resolvedCount = 0,
    closedCount = 0,
    totalResolved = 0,
    resolutionRate = 0,
    urgentHighCount = 0,
    urgentHighRate = 0,
    unassignedCount = 0,
    assignedCount = 0,
    assignmentRate = 0,
    categoryList = [],
    priorityList = [],
    statusLifecycle = [],
    teamList = [],
  } = analyticsData || {};

  const activeBacklog = openCount + inProgressCount;

  return (
    <section className="mt-2 mb-8 font-['Manrope',system-ui,sans-serif]">
      {/* Top 4 Summary Cards using KpiCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard
          label="Resolution Rate"
          value={`${resolutionRate}%`}
          trend="Target >90%"
          caption={`${totalResolved} of ${total} resolved`}
          tone="success"
          icon={FiCheckCircle}
          loading={loading}
        />
        <KpiCard
          label="Active Backlog"
          value={String(activeBacklog)}
          trend={activeBacklog > 0 ? "Pending action" : "Zero pending"}
          caption={`${openCount} open • ${inProgressCount} in progress`}
          tone={activeBacklog > 0 ? "warning" : "trust"}
          icon={FiClock}
          loading={loading}
        />
        <KpiCard
          label="Escalated Inquiries"
          value={String(urgentHighCount)}
          trend={`${urgentHighRate}% SLA tier`}
          caption="Urgent & High priority"
          tone={urgentHighCount > 0 ? "danger" : "trust"}
          icon={FiShield}
          loading={loading}
        />
        <KpiCard
          label="Staff Assignment"
          value={`${assignmentRate}%`}
          trend={unassignedCount > 0 ? `${unassignedCount} unassigned` : "Fully assigned"}
          caption={`${assignedCount} of ${total} assigned`}
          tone={unassignedCount > 0 ? "action" : "trust"}
          icon={FiUsers}
          loading={loading}
        />
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {/* Card 1: Queries by Topic Category */}
        <section className="p-4 bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col min-h-[310px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#eff6ff] text-[#0056c3] flex items-center justify-center text-sm font-bold">
                <FiLayers />
              </span>
              <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
                Queries by Category
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#737785]">
              {categoryList.length} {categoryList.length === 1 ? "Category" : "Categories"}
            </span>
          </div>

          {total === 0 || categoryList.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-6 border border-dashed border-[#e2e8f0] rounded-xl bg-[#fafbfe]">
              <div className="w-11 h-11 rounded-full bg-[#f1f5f9] flex items-center justify-center text-[#94a3b8] text-lg">
                <FiPieChart />
              </div>
              <strong className="text-xs font-bold text-[#475569]">
                No category records logged
              </strong>
              <p className="text-[11px] text-[#94a3b8] max-w-xs m-0">
                Inquiries will automatically categorize by topic as customer requests arrive.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-start gap-3 mt-1 overflow-y-auto max-h-[250px] pr-1">
              {categoryList.map((cat, idx) => (
                <div key={cat.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#191b23] truncate max-w-[210px]" title={cat.name}>
                      {cat.name}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#737785]">
                      {cat.count} ({cat.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx % 4 === 0
                          ? "bg-[#0056c3]"
                          : idx % 4 === 1
                          ? "bg-[#ea580c]"
                          : idx % 4 === 2
                          ? "bg-[#16a34a]"
                          : "bg-[#7c3aed]"
                      }`}
                      style={{ width: `${Math.max(4, cat.percent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Card 2: Priority & SLA Escalation Matrix */}
        <section className="p-4 bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col min-h-[310px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#fff0d8] text-[#d66c00] flex items-center justify-center text-sm font-bold">
                <FiAlertCircle />
              </span>
              <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
                Priority &amp; SLA Escalation
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#737785]">
              SLA Tier Targets
            </span>
          </div>

          {total === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-6 border border-dashed border-[#e2e8f0] rounded-xl bg-[#fafbfe]">
              <div className="w-11 h-11 rounded-full bg-[#f1f5f9] flex items-center justify-center text-[#94a3b8] text-lg">
                <FiShield />
              </div>
              <strong className="text-xs font-bold text-[#475569]">
                Zero priority escalations
              </strong>
              <p className="text-[11px] text-[#94a3b8] max-w-xs m-0">
                Inbound customer inquiries will appear stratified by SLA compliance tier.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-start gap-2.5 mt-1">
              {priorityList.map((p) => {
                const colorMap = {
                  Urgent: "bg-[#ef4444]",
                  High: "bg-[#f97316]",
                  Medium: "bg-[#0056c3]",
                  Low: "bg-[#64748b]",
                };

                return (
                  <div key={p.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#191b23]">{p.name} Priority</span>
                      <span className="text-[11px] font-extrabold text-[#737785]">
                        {p.count} tickets ({p.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          colorMap[p.name] || "bg-[#0056c3]"
                        }`}
                        style={{ width: `${Math.max(3, p.percent)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Card 3: Ticket Lifecycle Status Funnel */}
        <section className="p-4 bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col min-h-[310px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#ecfdf5] text-[#16a34a] flex items-center justify-center text-sm font-bold">
                <FiTrendingUp />
              </span>
              <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
                Lifecycle Funnel
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#737785]">
              Ticket Pipeline
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-start gap-2.5 mt-1">
            {statusLifecycle.map((st) => (
              <div key={st.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    <span className="font-bold text-[#191b23]">{st.label}</span>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#737785]">
                    {st.count} ({st.percent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(3, st.percent)}%`,
                      backgroundColor: st.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Concierge Staff Assignments Section */}
      <div className="mt-4 p-4 bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-3 mb-3 pb-2.5 border-b border-[#f1f5f9]">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#eff6ff] text-[#0056c3] flex items-center justify-center text-sm font-bold">
              <FiUserCheck />
            </span>
            <div>
              <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
                Concierge Staff Workload &amp; Routing
              </h3>
              <p className="text-[11px] text-[#737785] m-0 font-medium">
                Live distribution of active inquiries across concierge team members
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#0056c3] bg-[#eff6ff] border border-[#bfdbfe] px-2.5 py-0.5 rounded-full">
            {teamList.length} Staff Handlers
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {teamList.map((member) => (
            <div
              key={member.name}
              className="p-3 rounded-lg border border-[#ededf8] bg-[#fafbfe] flex flex-col gap-1.5 transition-all hover:border-[#0056c3]/40"
            >
              <div className="flex items-center justify-between">
                <strong className="text-xs font-extrabold text-[#191b23] truncate max-w-[120px]" title={member.name}>
                  {member.name}
                </strong>
                <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded-full bg-white border border-[#e2e8f0] text-[#0056c3]">
                  {member.count}
                </span>
              </div>
              <div className="text-[10.5px] text-[#737785] font-semibold">
                {member.active} active • {member.resolved} resolved
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#e2e8f0] overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-[#0056c3] transition-all"
                  style={{
                    width: `${total > 0 ? (member.count / total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
