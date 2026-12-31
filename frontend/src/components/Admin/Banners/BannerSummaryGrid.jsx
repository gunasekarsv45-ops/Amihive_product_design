import React, { useMemo, useState, useEffect } from "react";
import { FiImage, FiBarChart2, FiLayout, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";
import {
  PlacementIcon,
  computePerformanceMix,
  computePlacementSummary,
} from "./BannersShared";

export default function BannerSummaryGrid({
  banners = [],
  loading = false,
  onOpenMixModal = () => {},
  onOpenTopPerformingModal = () => {},
  onOpenPlacementModal = () => {},
}) {
  const [placementPage, setPlacementPage] = useState(1);
  const [topBannersPage, setTopBannersPage] = useState(1);
  const PLACEMENT_ITEMS_PER_PAGE = 4;
  const TOP_BANNERS_PER_PAGE = 3;

  const dynamicMix = useMemo(() => computePerformanceMix(banners), [banners]);
  const dynamicPlacements = useMemo(
    () => computePlacementSummary(banners),
    [banners]
  );
  const hasBanners = Array.isArray(banners) && banners.length > 0;

  const totalPlacementPages = Math.max(
    1,
    Math.ceil(dynamicPlacements.length / PLACEMENT_ITEMS_PER_PAGE)
  );

  const totalTopBannersPages = Math.max(
    1,
    Math.ceil(banners.length / TOP_BANNERS_PER_PAGE)
  );

  useEffect(() => {
    if (placementPage > totalPlacementPages) {
      setPlacementPage(1);
    }
  }, [totalPlacementPages, placementPage]);

  useEffect(() => {
    if (topBannersPage > totalTopBannersPages) {
      setTopBannersPage(1);
    }
  }, [totalTopBannersPages, topBannersPage]);

  const paginatedPlacements = useMemo(() => {
    const start = (placementPage - 1) * PLACEMENT_ITEMS_PER_PAGE;
    return dynamicPlacements.slice(start, start + PLACEMENT_ITEMS_PER_PAGE);
  }, [dynamicPlacements, placementPage]);

  const paginatedTopBanners = useMemo(() => {
    const start = (topBannersPage - 1) * TOP_BANNERS_PER_PAGE;
    return banners.slice(start, start + TOP_BANNERS_PER_PAGE);
  }, [banners, topBannersPage]);

  return (
    <section className="grid grid-cols-3 max-[1200px]:grid-cols-1 gap-3.5 mb-4">
      {/* Card 1: Banner Performance Mix */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f] font-['Manrope',sans-serif]">Banner Performance Mix</h3>
          {hasBanners && (
            <button
              type="button"
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-colors duration-180 hover:text-[#003882] hover:underline"
              onClick={onOpenMixModal}
            >
              View all
            </button>
          )}
        </div>
        {loading ? (
          <div
            style={{
              height: 240,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              width: "100%",
            }}
          >
            <div
              className="skeleton-shimmer"
              style={{ width: 130, height: 130, borderRadius: "50%" }}
            />
            <div style={{ display: "flex", gap: 12 }}>
              <div className="skeleton-shimmer" style={{ width: 60, height: 14, borderRadius: 4 }} />
              <div className="skeleton-shimmer" style={{ width: 60, height: 14, borderRadius: 4 }} />
              <div className="skeleton-shimmer" style={{ width: 60, height: 14, borderRadius: 4 }} />
            </div>
          </div>
        ) : hasBanners && dynamicMix.length > 0 ? (
          <div
            style={{ cursor: "pointer", flex: 1, display: "flex" }}
            onClick={onOpenMixModal}
          >
            <MasterPieChart
              centerTitle="TOTAL BANNERS"
              centerValue={String(banners.length)}
              data={dynamicMix.map((item) => ({
                label: item.label,
                percent: item.percent,
                count: item.count,
                color: item.color,
              }))}
              shape="circle"
              onItemClick={onOpenMixModal}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f3f3fe] text-[#7c4dff] grid place-items-center mb-2.5">
              <FiBarChart2 size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Performance Data</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Placement mix will be calculated when banners are created.
            </span>
          </div>
        )}
      </section>

      {/* Card 2: Top Performing Banners */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f] font-['Manrope',sans-serif]">Top Performing Banners</h3>
          <div className="flex items-center gap-2">
            {totalTopBannersPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTopBannersPage((p) => Math.max(1, p - 1))}
                  disabled={topBannersPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {topBannersPage}/{totalTopBannersPages}
                </span>
                <button
                  type="button"
                  onClick={() => setTopBannersPage((p) => Math.min(totalTopBannersPages, p + 1))}
                  disabled={topBannersPage >= totalTopBannersPages}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Next page"
                  aria-label="Next page"
                >
                  <FiChevronRight size={13} />
                </button>
              </div>
            )}
            {hasBanners && (
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-colors duration-180 hover:text-[#003882] hover:underline"
                onClick={onOpenTopPerformingModal}
              >
                View all
              </button>
            )}
          </div>
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 44, height: 32, borderRadius: 6 }}
                />
                <div style={{ flex: 1, marginLeft: 10 }}>
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 100, height: 14, borderRadius: 4, marginBottom: 5 }}
                  />
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 70, height: 12, borderRadius: 4 }}
                  />
                </div>
                <div className="ml-auto text-right shrink-0">
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 45, height: 14, borderRadius: 4 }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : hasBanners ? (
          <div className="flex-1 flex flex-col justify-between">
            <div className="grid gap-2 mt-1.5">
              {paginatedTopBanners.map((b) => (
                <div
                  className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 cursor-pointer hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)]"
                  key={b.id}
                  onClick={onOpenTopPerformingModal}
                >
                  <div className="w-11 h-7 rounded-md overflow-hidden border border-[#dfe4ef] bg-[#f7f8fa] grid place-items-center shrink-0">
                    {b.imageUrl || b.image ? (
                      <img
                        src={b.imageUrl ? b.imageUrl.split(";")[0] : b.image}
                        alt={b.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <FiImage className="text-gray-400" size={14} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-xs font-bold text-[#10172f] truncate">{b.name}</strong>
                    <small className="block text-[10.5px] text-[#667085] mt-px truncate">
                      {b.placement} · {(b.impressions || 0).toLocaleString()} Impr
                    </small>
                  </div>
                  <div className="ml-auto text-right shrink-0">
                    <strong className="block text-[11.5px] font-extrabold text-[#16a34a]">
                      {(b.ctr || 0).toFixed(1)}% CTR
                    </strong>
                    <small className="block text-[10px] text-[#667085] mt-px">{b.status}</small>
                  </div>
                </div>
              ))}
            </div>

            {totalTopBannersPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(topBannersPage - 1) * TOP_BANNERS_PER_PAGE + 1}–{Math.min(topBannersPage * TOP_BANNERS_PER_PAGE, banners.length)} of {banners.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={topBannersPage <= 1}
                    onClick={() => setTopBannersPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalTopBannersPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = topBannersPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setTopBannersPage(page)}
                        className={`w-6 h-6 rounded-md text-[11px] font-bold grid place-items-center cursor-pointer transition-all ${
                          isActive
                            ? "bg-[#0056c3] text-white border border-[#0056c3] shadow-xs"
                            : "border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={topBannersPage >= totalTopBannersPages}
                    onClick={() => setTopBannersPage((p) => Math.min(totalTopBannersPages, p + 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Next page"
                    aria-label="Next page"
                  >
                    <FiChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#0056c3] grid place-items-center mb-2.5">
              <FiImage size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Banner Data</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Active banners will appear here ranked by engagement.
            </span>
          </div>
        )}
      </section>

      {/* Card 3: Placement Summary */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full min-h-[300px]">
        <div className="flex items-center justify-between gap-2.5 mb-3 shrink-0">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f] font-['Manrope',sans-serif]">Placement Summary</h3>
          <div className="flex items-center gap-2">
            {totalPlacementPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPlacementPage((p) => Math.max(1, p - 1))}
                  disabled={placementPage <= 1}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Previous page"
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={13} />
                </button>
                <span className="text-[11px] font-bold text-[#64748b] px-0.5 select-none">
                  {placementPage}/{totalPlacementPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPlacementPage((p) => Math.min(totalPlacementPages, p + 1))}
                  disabled={placementPage >= totalPlacementPages}
                  className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Next page"
                  aria-label="Next page"
                >
                  <FiChevronRight size={13} />
                </button>
              </div>
            )}
            {hasBanners && (
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-colors duration-180 hover:text-[#003882] hover:underline"
                onClick={onOpenPlacementModal}
              >
                View all
              </button>
            )}
          </div>
        </div>
        {loading ? (
          <div className="grid gap-1 mt-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div className="grid grid-cols-[1fr_78px_52px] gap-2 items-center py-1 border-b border-[#edf0f6]/60 last:border-b-0" key={i}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 28, height: 28, borderRadius: 6 }}
                />
                <div style={{ flex: 1, margin: "0 10px" }}>
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 90, height: 13, borderRadius: 4, marginBottom: 6 }}
                  />
                  <div
                    className="skeleton-shimmer"
                    style={{ width: "80%", height: 6, borderRadius: 999 }}
                  />
                </div>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 40, height: 13, borderRadius: 4 }}
                />
              </div>
            ))}
          </div>
        ) : dynamicPlacements.length > 0 ? (
          <div className="flex-1 flex flex-col justify-between">
            <div className="grid gap-1 mt-1.5">
              <div className="grid grid-cols-[1fr_78px_52px] gap-2 items-center pb-1.5 border-b border-[#edf0f6] text-[#10172f] text-[11px] font-bold">
                <span>Placement</span>
                <span style={{ textAlign: "right" }}>Impressions</span>
                <span style={{ textAlign: "right" }}>CTR</span>
              </div>
              {paginatedPlacements.map((item) => (
                <div
                  className="grid grid-cols-[1fr_78px_52px] gap-2 items-center py-1 border-b border-[#edf0f6]/60 last:border-b-0 cursor-pointer rounded px-1 transition-colors hover:bg-[#f8faff]"
                  key={item.label}
                  onClick={onOpenPlacementModal}
                >
                  <div className="flex items-center gap-2 text-[11.5px] min-w-0">
                    <div className="w-[26px] h-[26px] rounded-md bg-[#f8faff] border border-[#ededf8] grid place-items-center text-[13px] shrink-0" style={{ color: item.color }}>
                      <PlacementIcon type={item.icon} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span
                          className="truncate block"
                          title={item.label}
                          style={{ fontSize: 12, fontWeight: 500, color: "#10172f" }}
                        >
                          {item.label}
                        </span>
                        <span
                          className="shrink-0"
                          style={{
                            fontSize: 9.5,
                            fontWeight: 500,
                            color: "#64748b",
                            background: "#f1f5f9",
                            padding: "1px 5px",
                            borderRadius: 3,
                          }}
                        >
                          {item.activeBanners} active
                        </span>
                      </div>
                      <div className="w-full h-1 bg-[#f1f5f9] rounded-full overflow-hidden flex mt-1">
                        <i
                          className="h-1 rounded-full"
                          style={{ background: item.color, width: item.fillRate }}
                        />
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      textAlign: "right",
                      fontWeight: 500,
                      fontSize: 11.5,
                      color: "#10172f",
                    }}
                  >
                    {item.impressions}
                  </span>
                  <span
                    style={{
                      textAlign: "right",
                      fontWeight: 500,
                      fontSize: 11.5,
                      color: "#0b6b1d",
                    }}
                  >
                    {item.ctr}
                  </span>
                </div>
              ))}
            </div>

            {totalPlacementPages > 1 && (
              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#edf0f6] text-[11px] text-[#667085]">
                <span className="font-medium">
                  Showing {(placementPage - 1) * PLACEMENT_ITEMS_PER_PAGE + 1}–{Math.min(placementPage * PLACEMENT_ITEMS_PER_PAGE, dynamicPlacements.length)} of {dynamicPlacements.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={placementPage <= 1}
                    onClick={() => setPlacementPage((p) => Math.max(1, p - 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Previous page"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={13} />
                  </button>
                  {Array.from({ length: totalPlacementPages }).map((_, i) => {
                    const page = i + 1;
                    const isActive = placementPage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setPlacementPage(page)}
                        className={`w-6 h-6 rounded-md text-[11px] font-bold grid place-items-center cursor-pointer transition-all ${
                          isActive
                            ? "bg-[#0056c3] text-white border border-[#0056c3] shadow-xs"
                            : "border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={placementPage >= totalPlacementPages}
                    onClick={() => setPlacementPage((p) => Math.min(totalPlacementPages, p + 1))}
                    className="w-6 h-6 rounded-md border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Next page"
                    aria-label="Next page"
                  >
                    <FiChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#667085] grid place-items-center mb-2.5">
              <FiLayout size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Placements Tracked</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Placement slot summaries will populate once banners are assigned.
            </span>
          </div>
        )}
      </section>
    </section>
  );
}
