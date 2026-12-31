import React, { useState } from "react";
import { FiCheck, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterPieChart from "../Universal/MasterPieChart";
import {
  buildPath,
  categoryDistribution,
  recentSyncs,
  syncFailed,
  syncSuccess,
  syncTotal,
} from "./IntegrationsShared";

export function SynchronizationChart({
  total = syncTotal,
  success = syncSuccess,
  failed = syncFailed,
  labels = [],
}) {
  const width = 520;
  const height = 170;
  const hasData = total && total.length > 0;

  if (!hasData) {
    return (
      <div className="h-[170px] flex flex-col items-center justify-center text-center text-[#788296] text-xs">
        <p className="font-semibold text-sm text-[#10172f] mb-1">No Synchronization Data</p>
        <p>Sync trends will appear once integrations begin scheduled operations.</p>
      </div>
    );
  }

  const totalPath = buildPath(total, width, height);
  const successPath = buildPath(success, width, height);
  const failedPath = buildPath(failed, width, height);

  return (
    <svg className="w-full h-[170px] block" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="syncGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#176cec" stopOpacity=".14" />
          <stop offset="100%" stopColor="#176cec" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[35, 70, 105, 140].map((y) => (
        <line key={y} x1="30" x2="500" y1={y} y2={y} className="stroke-[#edf0f6] stroke-[1]" />
      ))}

      <text x="4" y="38" className="text-[9.5px] fill-[#788296]">
        1.2K
      </text>
      <text x="8" y="73" className="text-[9.5px] fill-[#788296]">
        900
      </text>
      <text x="8" y="108" className="text-[9.5px] fill-[#788296]">
        600
      </text>
      <text x="8" y="143" className="text-[9.5px] fill-[#788296]">
        300
      </text>
      <text x="19" y="165" className="text-[9.5px] fill-[#788296]">
        0
      </text>

      <path d={`${totalPath} L 490 153 L 30 153 Z`} className="fill-[url(#syncGradient)]" />
      <path d={totalPath} className="fill-none stroke-[#176cec] stroke-2" />
      <path d={successPath} className="fill-none stroke-[#17a45b] stroke-2" />
      <path d={failedPath} className="fill-none stroke-[#e5484d] stroke-[1.7]" />

      {labels.map((label, index) => (
        <text key={label} x={36 + index * (430 / Math.max(1, labels.length - 1))} y="166" className="text-[9.5px] fill-[#788296]">
          {label}
        </text>
      ))}
    </svg>
  );
}

export function SynchronizationOverview({ loading = false, data }) {
  const [period, setPeriod] = useState("This Week");

  return (
    <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] p-[18px] min-h-[240px]">
      <div className="flex items-center justify-between gap-2.5 mb-2">
        <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Synchronization Overview</h3>
        <MasterDropdown
          value={period}
          onChange={(val) => setPeriod(val)}
          options={[
            { value: "This Week", label: "This Week" },
            { value: "Last Week", label: "Last Week" },
            { value: "This Month", label: "This Month" },
          ]}
          rightAlign
        />
      </div>

      <div className="flex items-center gap-3.5 my-3 mb-1 text-[#526079] text-[11px] font-semibold">
        <span>
          <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-sm bg-[#17a45b]" />
          Successful
        </span>
        <span>
          <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-sm bg-[#e5484d]" />
          Failed
        </span>
        <span>
          <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-sm bg-[#176cec]" />
          Total Syncs
        </span>
      </div>

      {loading ? (
        <div className="h-[220px] flex items-center justify-center">
          <div className="skeleton-shimmer w-[95%] h-[180px] rounded-lg" />
        </div>
      ) : (
        <SynchronizationChart
          total={data?.total}
          success={data?.success}
          failed={data?.failed}
          labels={data?.labels}
        />
      )}
    </section>
  );
}

export function SyncActivityRow({ item }) {
  return (
    <div className="grid grid-cols-[32px_1fr_auto] gap-3 items-start py-2.5 border-b border-[#edf0f6] last:border-b-0">
      <span
        className={`w-7 h-7 rounded-full grid place-items-center text-[13px] font-extrabold ${
          item.status === "success"
            ? "bg-[#ddf7e6] text-[#159543]"
            : "bg-[#ffe5e8] text-[#dd3941]"
        }`}
      >
        {item.status === "success" ? <FiCheck /> : <FiX />}
      </span>
      <div>
        <strong className="block text-xs font-bold text-[#10172f]">{item.name}</strong>
        <span className="block mt-0.5 text-[#68738a] text-[10.5px]">{item.text}</span>
      </div>
      <div className="text-right">
        <strong className="block text-[11px] text-[#4e5a73] font-bold">{item.relative}</strong>
        <span className="block mt-0.5 text-[10px] text-[#667085]">{item.time}</span>
      </div>
    </div>
  );
}

export function RecentSyncActivities({ loading = false, items = recentSyncs }) {
  return (
    <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] p-[18px] min-h-[240px]">
      <div className="flex items-center justify-between gap-2.5 mb-2">
        <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Recent Sync Activities</h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0b57d0] text-[11.5px] font-bold cursor-pointer hover:underline"
        >
          View all
        </button>
      </div>
      <div className="grid mt-2.5">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="grid grid-cols-[32px_1fr_auto] gap-3 items-start py-2.5 border-b border-[#edf0f6] last:border-b-0">
              <div className="skeleton-shimmer w-7 h-7 rounded-full" />
              <div className="flex-1">
                <div className="skeleton-shimmer w-[100px] h-3.5 rounded mb-1" />
                <div className="skeleton-shimmer w-[140px] h-3 rounded" />
              </div>
              <div className="skeleton-shimmer w-[50px] h-3 rounded" />
            </div>
          ))
        ) : items && items.length > 0 ? (
          items.map((item) => <SyncActivityRow key={item.id} item={item} />)
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#68738a] text-xs">
            <p className="font-semibold text-sm text-[#10172f] mb-1">No Recent Syncs</p>
            <p>Activity logs will show here when integrations trigger events.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function IntegrationCategories({
  loading = false,
  items = categoryDistribution,
  totalCount = 0,
}) {
  return (
    <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] p-[18px] min-h-[240px]">
      <div className="flex items-center justify-between gap-2.5 mb-2">
        <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Integration Categories</h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0b57d0] text-[11.5px] font-bold cursor-pointer hover:underline"
        >
          View all
        </button>
      </div>
      {loading ? (
        <div className="h-[220px] flex flex-col items-center justify-center gap-4">
          <div className="skeleton-shimmer w-[120px] h-[120px] rounded-full" />
          <div className="flex gap-2.5">
            <div className="skeleton-shimmer w-[50px] h-3 rounded" />
            <div className="skeleton-shimmer w-[50px] h-3 rounded" />
          </div>
        </div>
      ) : items && items.length > 0 ? (
        <MasterPieChart
          shape="circle"
          centerTitle="TOTAL"
          centerValue={String(totalCount || items.length)}
          data={items.map((item) => [item.label, item.value, item.color])}
          conicGradient={undefined}
        />
      ) : (
        <div className="h-[180px] flex flex-col items-center justify-center text-center text-[#68738a] text-xs">
          <p className="font-semibold text-sm text-[#10172f] mb-1">No Category Data</p>
          <p>Categories will be categorized automatically as integrations are configured.</p>
        </div>
      )}
    </section>
  );
}

export default function BottomAnalytics({
  loading = false,
  syncData,
  recentActivities,
  categories,
  totalIntegrations = 0,
}) {
  return (
    <section className="grid grid-cols-[minmax(340px,1.05fr)_minmax(340px,1fr)_minmax(330px,0.95fr)] max-[1050px]:grid-cols-1 gap-4">
      <SynchronizationOverview loading={loading} data={syncData} />
      <RecentSyncActivities loading={loading} items={recentActivities} />
      <IntegrationCategories
        loading={loading}
        items={categories}
        totalCount={totalIntegrations}
      />
    </section>
  );
}
