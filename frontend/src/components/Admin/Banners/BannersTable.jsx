import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { imgUrl } from "../../../services/auth/api";
import { FiEye, FiMoreVertical, FiRefreshCw, FiArchive, FiImage } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import {
  bannerImages,
  PlacementIcon,
  ctrTone,
  StatusPill,
  RowMenu,
} from "./BannersShared";


function BannerTableThumbnail({ banner }) {
  const p = (banner.placement || "").toLowerCase();
  const isTopTicker = p.includes("top") && (p.includes("caros") || p.includes("carousel"));
  const isLogoMarquee = p.includes("logo");
  const isFourPillars = (p.includes("pillar") || p.includes("authenticity")) && !p.includes("below") && !p.includes("trust");
  const isTrustBar = p.includes("below") || p.includes("trust");
  const isAuth = ["sign in", "sign up", "forgot", "password", "auth"].some((k) => p.includes(k));
  const isPromo = p.includes("promo");
  const isCategory = p.includes("category");
  const isHomeCarosal = !isLogoMarquee && !isTopTicker && (p.includes("home carosal") || p.includes("home carousel") || p.includes("home hero"));

  const allImages = (banner.imageUrl || banner.image || "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  const slideCount = allImages.length;

  const [imgFailed, setImgFailed] = React.useState(false);

  let previewUrl = "";
  if (!imgFailed) {
    if (isHomeCarosal) {
      const validPhoto = allImages.find((img) => !img.includes("brands/") && !img.includes(".svg") && !img.includes("fastrack"));
      previewUrl = validPhoto || allImages[0] || "";
    } else if (isAuth) {
      const validPhoto = allImages.find((img) => !img.includes("brands/") && !img.includes(".svg") && !img.includes("fastrack") && !img.includes("photo-1522335789203"));
      previewUrl = validPhoto || allImages[0] || "";
    } else if (isPromo) {
      previewUrl = allImages[0] || "";
    } else if (isLogoMarquee) {
      previewUrl = allImages[0] || "/images/brands/casio.svg";
    } else if (isCategory) {
      previewUrl = allImages[0] || "";
    } else if (allImages.length > 0) {
      previewUrl = allImages[0];
    }
  }

  if (isTopTicker) {
    return (
      <div className="w-[72px] h-[46px] shrink-0 rounded-lg overflow-hidden border border-[#123B3A]/30 bg-gradient-to-br from-[#123B3A] to-[#0A2221] flex flex-col items-center justify-center p-1 relative shadow-xs">
        <span className="text-[12px] text-[#C7A66A]">✨</span>
        <span className="text-[7.5px] font-black uppercase tracking-wider text-white/90 mt-0.5">TICKER</span>
        <span className="absolute right-1 bottom-0.5 text-[7px] font-extrabold text-[#C7A66A] bg-black/40 px-1 rounded">MARQUEE</span>
      </div>
    );
  }

  if (isFourPillars && (!previewUrl || imgFailed)) {
    return (
      <div className="w-[72px] h-[46px] shrink-0 rounded-lg overflow-hidden border border-[#C7A66A]/40 bg-gradient-to-br from-[#123B3A] to-[#1c4745] flex flex-col items-center justify-center p-1 relative shadow-xs">
        <span className="text-[12px]">🛡️</span>
        <span className="text-[7.5px] font-black uppercase tracking-wider text-[#F2E9D8] mt-0.5">4 PILLARS</span>
        <span className="absolute right-1 bottom-0.5 text-[7px] font-extrabold text-[#C7A66A] bg-black/40 px-1 rounded">HOROLOGY</span>
      </div>
    );
  }

  if (isTrustBar && (!previewUrl || imgFailed)) {
    return (
      <div className="w-[72px] h-[46px] shrink-0 rounded-lg overflow-hidden border border-[#ca8a04]/40 bg-gradient-to-br from-[#713f12] to-[#451a03] flex flex-col items-center justify-center p-1 relative shadow-xs">
        <span className="text-[12px]">🚚</span>
        <span className="text-[7.5px] font-black uppercase tracking-wider text-[#fef08a] mt-0.5">TRUST BAR</span>
        <span className="absolute right-1 bottom-0.5 text-[7px] font-extrabold text-[#fef08a] bg-black/40 px-1 rounded">4 PROMISES</span>
      </div>
    );
  }

  const resolvedSrc = imgUrl(previewUrl);

  return (
    <div className="w-[72px] h-[46px] shrink-0 rounded-lg overflow-hidden border border-[#c2c6d5] bg-[#f6f7fa] grid place-items-center relative shadow-xs">
      {resolvedSrc && !imgFailed ? (
        <img
          src={resolvedSrc}
          alt={banner.name || "Banner Preview"}
          className={`w-full h-full ${isLogoMarquee ? "object-contain p-1.5 bg-white" : "object-cover object-center"}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#f1f3f9] text-[#707776]">
          <FiImage size={16} />
          <span className="text-[7px] font-bold mt-0.5 uppercase">No Image</span>
        </div>
      )}

      {slideCount > 1 && (
        <span
          className="absolute right-1 bottom-1 text-[8.5px] font-black bg-[#0056c3]/90 text-white px-1.5 py-0.2 rounded backdrop-blur-[2px] shadow-xs"
          title={`${slideCount} slides carousel`}
        >
          {slideCount} {isLogoMarquee ? "🏷️" : "🎠"}
        </span>
      )}

      {banner.sortOrder > 0 && (
        <span
          className="absolute left-1 top-1 text-[9px] font-extrabold bg-black/60 text-white px-1 rounded backdrop-blur-[2px]"
          title={`Sort Order: ${banner.sortOrder}`}
        >
          #{banner.sortOrder}
        </span>
      )}
    </div>
  );
}


export default function BannersTable({
  banners = [],
  loading = false,
  drawer = null,
  rowMenuOpenId = null,
  setRowMenuOpenId = () => {},
  onView = () => {},
  onEdit = () => {},
  onArchive = () => {},
  onDuplicate = () => {},
  onDelete = () => {},
  onResetFilters,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(banners.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [banners.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, banners.length);
  const displayedBanners = banners.slice(startIndex, endIndex);

  return (
    <>
      {/* Desktop Table */}
      <div className="w-full overflow-x-auto min-h-[280px] max-md:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[840px]">
          <thead>
            <tr className="h-11">
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Banner
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Placement
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Schedule
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Impressions
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Clicks
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                CTR
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Status
              </th>
              <th className="w-[100px] h-11 bg-[#f3f3fe] text-[#191b23] text-right text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton-shimmer w-[60px] h-[38px] shrink-0 rounded-lg" />
                      <div className="flex flex-col gap-1">
                        <div className="skeleton-shimmer h-3.5 w-28 rounded-md" />
                        <div className="skeleton-shimmer h-2.5 w-16 rounded-md" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-24 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-20 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-16 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-14 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-12 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-6 w-20 rounded-full" />
                  </td>
                  <td className="px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : displayedBanners.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 px-4">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <div className="w-12 h-12 rounded-full bg-[#f0f4ff] text-[#0056c3] grid place-items-center mb-1">
                      <FiImage size={22} />
                    </div>
                    <strong className="text-sm font-extrabold text-[#191b23]">No banners found</strong>
                    <p className="text-xs text-[#667085] m-0">
                      No banners match your current filters. Try resetting search, placement, or status options.
                    </p>
                    {onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="mt-2 h-8 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] cursor-pointer transition-colors"
                      >
                        Reset All Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              displayedBanners.map((b, index) => {
                const isDropUp = index > 0 && index >= displayedBanners.length - 2;
                return (
                  <tr
                    key={b.id}
                    className={`h-[68px] transition-colors duration-160 hover:bg-[#fafbfe] ${
                      drawer?.id === b.id ? "!bg-[#f0f4ff]" : ""
                    }`}
                    style={{
                      position: "relative",
                      zIndex: rowMenuOpenId === b.id ? 100 : 1,
                    }}
                  >
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <BannerTableThumbnail banner={b} />
                      <div className="flex flex-col justify-center min-w-0 max-w-[260px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {b.campaign && (
                            <span className="inline-block text-[9px] uppercase tracking-wider font-extrabold text-[#7c4dff] bg-[#f3efff] px-1.5 py-0.5 rounded">
                              {b.campaign}
                            </span>
                          )}
                          {b.showCountdown && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#b45309] bg-[#fef3c7] px-1.5 py-0.5 rounded"
                              title={b.countdownEndsAt ? `Ends at: ${b.countdownEndsAt}` : "Countdown Active"}
                            >
                              ⏱️ Timer
                            </span>
                          )}
                        </div>
                        <strong className="block text-[13px] font-bold text-[#191b23] leading-tight truncate mt-0.5" title={b.name}>
                          {b.name}
                        </strong>
                        {b.subtitle ? (
                          <small className="block text-[11px] text-[#667085] truncate leading-tight mt-0.5">
                            {b.subtitle}
                          </small>
                        ) : (
                          <small className="block text-[11px] font-medium text-[#8c95a6] leading-tight mt-0.5">
                            ID: {b.id}
                          </small>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-[#0056c3] shrink-0">
                          <PlacementIcon type={b.placementIcon} />
                        </span>
                        <strong className="font-bold text-[#191b23]">{b.placement}</strong>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-[#475467] bg-[#f1f3f9] px-1.5 py-0.5 rounded">
                          {b.device || "All"}
                        </span>
                        {(b.placement === "Home Carosal" || b.placement === "Home Carousel" || b.placement === "Home Hero") && (
                          <span className="text-[9.5px] font-extrabold text-[#7c4dff] bg-[#f5f3ff] px-1.5 py-0.5 rounded">
                            Carousel Showcase
                          </span>
                        )}
                        {b.placement === "Home Promo" && (
                          <span className="text-[9.5px] font-extrabold text-[#7c4dff] bg-[#f5f3ff] px-1.5 py-0.5 rounded">
                            Promo Strip
                          </span>
                        )}
                        {(b.placement === "Sign In" || b.placement === "Sign Up" || b.placement === "Forgot Password" || b.placement?.includes("Auth")) && (
                          <span className="text-[9.5px] font-extrabold text-[#123B3A] bg-[#dde9e4] px-1.5 py-0.5 rounded">
                            Auth Split Card
                          </span>
                        )}
                        {((b.placement || "").toLowerCase().includes("top") && ((b.placement || "").toLowerCase().includes("carousel") || (b.placement || "").toLowerCase().includes("caros"))) && (
                          <span className="text-[9.5px] font-extrabold text-[#0D2D2C] bg-[#dde9e4] px-1.5 py-0.5 rounded">
                            Top Marquee
                          </span>
                        )}
                        {((b.placement || "").toLowerCase().includes("logo")) && (
                          <span className="text-[9.5px] font-extrabold text-[#475467] bg-[#f1f5f9] px-1.5 py-0.5 rounded">
                            Logo Marquee
                          </span>
                        )}
                        {(((b.placement || "").toLowerCase().includes("pillar") || (b.placement || "").toLowerCase().includes("authenticity")) &&
                          !((b.placement || "").toLowerCase().includes("below") || (b.placement || "").toLowerCase().includes("trust") || (b.placement || "").toLowerCase().includes("delivery"))) && (
                          <span className="text-[9.5px] font-extrabold text-[#123B3A] bg-[#e6f4f1] px-1.5 py-0.5 rounded">
                            Four Pillars
                          </span>
                        )}
                        {(((b.placement || "").toLowerCase().includes("below") || (b.placement || "").toLowerCase().includes("trust") || (b.placement || "").toLowerCase().includes("delivery"))) && (
                          <span className="text-[9.5px] font-extrabold text-[#854d0e] bg-[#fef9c3] px-1.5 py-0.5 rounded">
                            Trust Guarantees
                          </span>
                        )}
                        {((b.placement || "").toLowerCase().includes("investment") || (b.placement || "").toLowerCase().includes("budget") || (b.placement || "").toLowerCase().includes("price range")) && (
                          <span className="text-[9.5px] font-extrabold text-[#123B3A] bg-[#dde9e4] px-1.5 py-0.5 rounded">
                            Price Tiers
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    {b.schedule && !b.schedule.includes("No Limit") && b.schedule !== "Open Schedule" ? (
                      b.schedule
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0056c3] bg-[#eff6ff] border border-[#bfdbfe] px-2 py-0.5 rounded-full">
                        ♾️ No Limit
                      </span>
                    )}
                  </td>
                  <td className="px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    {(b.impressions ?? 0).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    {(b.clicks ?? 0).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 text-[13px] font-medium border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    <span className={ctrTone(b.ctr)}>
                      {Number(b.ctr ?? 0).toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                    <StatusPill status={b.status} />
                  </td>
                  <td className="px-4 text-[13px] font-medium border-b border-[#ededf8] bg-inherit" style={{ position: "relative", zIndex: rowMenuOpenId === b.id ? 100 : 1 }}>
                    <div
                      className="flex items-center justify-end gap-2"
                      style={{ position: "relative", zIndex: rowMenuOpenId === b.id ? 100 : 1 }}
                    >
                      <button
                        type="button"
                        title="View Details"
                        className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                        onClick={() => onView(b)}
                      >
                        <FiEye />
                      </button>
                      <div style={{ position: "relative", zIndex: rowMenuOpenId === b.id ? 101 : 1 }}>
                        <button
                          type="button"
                          title="More Actions"
                          className={`w-8 h-8 border rounded-lg grid place-items-center text-sm cursor-pointer transition-all duration-180 ${
                            rowMenuOpenId === b.id
                              ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                              : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                          }`}
                          onClick={() =>
                            setRowMenuOpenId((curr) => (curr === b.id ? null : b.id))
                          }
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {rowMenuOpenId === b.id && (
                            <>
                              <div
                                className="fixed inset-0 z-[9990]"
                                onClick={() => setRowMenuOpenId(null)}
                              />
                              <RowMenu
                                banner={b}
                                dropUp={isDropUp}
                                onEdit={(banner) => onEdit(banner)}
                                onArchive={onArchive}
                                onDuplicate={onDuplicate}
                                onDelete={onDelete}
                                onClose={() => setRowMenuOpenId(null)}
                              />
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Table Cards */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "12px 0" }}>
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                padding: 14,
                background: "#fff",
                borderRadius: 10,
                border: "1px solid #dfe4ef",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 110, height: 16, borderRadius: 4 }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 60, height: 18, borderRadius: 999 }}
                />
              </div>
              <div
                className="skeleton-shimmer"
                style={{ width: "60%", height: 12, borderRadius: 4, marginBottom: 6 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: "40%", height: 12, borderRadius: 4 }}
              />
            </div>
          ))}
        </div>
      ) : (
        <MobileTableCards
          items={displayedBanners}
          renderItem={(b) => (
            <MobileTableCard
              key={b.id}
              title={b.name}
              subtitle={`ID: ${b.id}`}
              badge={<StatusPill status={b.status} />}
              meta={[
                { label: "Placement", value: `${b.placement} (${b.device || "All"})` },
                { label: "Campaign", value: b.campaign || "—" },
                { label: "Schedule", value: b.schedule },
                {
                  label: "Config",
                  value: `${b.sortOrder > 0 ? `Order #${b.sortOrder}` : "Default"} · ${
                    b.showCountdown ? "⏱️ Countdown" : "Standard"
                  }`,
                },
                { label: "Clicks / CTR", value: `${(b.clicks ?? 0).toLocaleString("en-IN")} (${Number(b.ctr ?? 0).toFixed(1)}%)` },
              ]}
              actions={
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%" }}>
                  <button
                    type="button"
                    className="mobile-table-card-action-btn"
                    onClick={() => onView(b)}
                  >
                    <FiEye /> View Details
                  </button>
                  <button
                    type="button"
                    className="mobile-table-card-action-btn"
                    onClick={() => onArchive(b.id)}
                    style={{
                      color: b.status === "Archived" ? "#0056c3" : "#d32f2f",
                      borderColor: b.status === "Archived" ? "#c2c6d5" : "#f5c6cb",
                    }}
                  >
                    {b.status === "Archived" ? (
                      <>
                        <FiRefreshCw /> Restore
                      </>
                    ) : (
                      <>
                        <FiArchive /> Archive
                      </>
                    )}
                  </button>
                </div>
              }
            />
          )}
        />
      )}

      {/* Pagination Footer */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-[#ffffff] text-xs text-[#737785] font-semibold flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span>
            Showing {banners.length === 0 ? 0 : startIndex + 1}–{endIndex} of {banners.length} banners
          </span>
          <div className="flex items-center gap-2 text-xs text-[#737785]">
            <span>Per page:</span>
            <MasterDropdown
              options={[5, 6, 10, 20]}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setCurrentPage(1);
              }}
              dropUp
              compact
            />
          </div>
        </div>

        {/* Pagination Buttons */}
        <AdminPagination
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </>
  );
}
