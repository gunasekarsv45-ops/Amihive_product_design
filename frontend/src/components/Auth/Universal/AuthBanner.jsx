import React, { useState, useEffect } from "react";
import { homeService } from "../../../services/Customer/homeService";
import { imgUrl } from "../../../services/auth/api";
import { DEFAULT_AUTH_BANNER_IMAGE } from "../../Admin/Banners/BannersShared";
import { WatchIcon } from "./AuthIcons";

export default function AuthBanner({
  placement = "Sign In",
  storageKey = "amihive_auth_banner_signin",
}) {
  const [authBanner, setAuthBanner] = useState(null);
  const [bannerLoading, setBannerLoading] = useState(true);

  const loadLocalAuthBanner = () => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) {
          const raw = parsed.imageUrl || parsed.image || "";
          const img =
            raw.includes("brands/") ||
            raw.includes(".svg") ||
            raw.includes("fastrack") ||
            raw.includes("photo-1522335789203")
              ? DEFAULT_AUTH_BANNER_IMAGE
              : raw || DEFAULT_AUTH_BANNER_IMAGE;
          return {
            ...parsed,
            title: parsed.title || parsed.name,
            imageUrl: imgUrl(img),
          };
        }
      }
    } catch {}
    return null;
  };

  useEffect(() => {
    const local = loadLocalAuthBanner();
    if (local) {
      setAuthBanner(local);
      setBannerLoading(false);
    } else {
      setBannerLoading(true);
    }

    const onUpdated = () => {
      const updated = loadLocalAuthBanner();
      if (updated) setAuthBanner(updated);
    };
    window.addEventListener("amihive_auth_banner_updated", onUpdated);

    homeService
      .getBanners({ placement, device: "Desktop" })
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          const banner = list[0];
          const localCheck = loadLocalAuthBanner();
          if (!localCheck) {
            const raw = banner.imageUrl || banner.image || "";
            const img =
              raw.includes("brands/") ||
              raw.includes(".svg") ||
              raw.includes("fastrack") ||
              raw.includes("photo-1522335789203")
                ? DEFAULT_AUTH_BANNER_IMAGE
                : raw || DEFAULT_AUTH_BANNER_IMAGE;
            setAuthBanner({
              ...banner,
              imageUrl: imgUrl(img),
            });
          }
        } else {
          homeService
            .getBanners({ placement: "Auth", device: "Desktop" })
            .then((authList) => {
              if (Array.isArray(authList) && authList.length > 0) {
                const banner = authList[0];
                const localCheck = loadLocalAuthBanner();
                if (!localCheck) {
                  const raw = banner.imageUrl || banner.image || "";
                  const img =
                    raw.includes("brands/") ||
                    raw.includes(".svg") ||
                    raw.includes("fastrack") ||
                    raw.includes("photo-1522335789203")
                      ? DEFAULT_AUTH_BANNER_IMAGE
                      : raw || DEFAULT_AUTH_BANNER_IMAGE;
                  setAuthBanner({
                    ...banner,
                    imageUrl: imgUrl(img),
                  });
                }
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        console.warn(`[AuthBanner] Could not fetch banner (${placement}) from API:`, err);
      })
      .finally(() => {
        setBannerLoading(false);
      });

    return () => window.removeEventListener("amihive_auth_banner_updated", onUpdated);
  }, [placement, storageKey]);

  return (
    <div className="hidden lg:flex m-4 p-7 flex-col justify-between rounded-[20px] text-white bg-[#123B3A] relative overflow-hidden min-w-0">
      {bannerLoading ? (
        <div className="flex flex-col gap-4 animate-pulse">
          <div className="h-8 bg-white/20 rounded-md w-3/4 mb-2" />
          <div className="h-4 bg-white/15 rounded w-full" />
          <div className="h-4 bg-white/15 rounded w-5/6" />
          <div className="mt-6 flex-1 min-h-[220px] rounded-[18px] bg-white/10" />
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-[26px] xl:text-[34px] leading-[1.18] tracking-[-0.8px] font-extrabold mb-3.5 text-white whitespace-pre-line">
              {authBanner?.title || "Amihive Watches"}
            </h1>
            {authBanner?.subtitle && (
              <p className="text-[13.5px] leading-[1.6] text-white/80 font-normal max-w-full">
                {authBanner.subtitle}
              </p>
            )}
          </div>

          {authBanner?.imageUrl ? (
            <div className="mt-6 flex-1 min-h-[220px] rounded-[18px] overflow-hidden relative shadow-[0_8px_24px_rgba(0,0,0,0.2)] border border-white/10">
              <img
                src={authBanner.imageUrl}
                alt={authBanner.title || "Storefront Banner"}
                className="w-full h-full object-cover object-center block"
              />
            </div>
          ) : (
            <div className="mt-6 flex-1 min-h-[220px] rounded-[18px] flex flex-col items-center justify-center p-6 text-center border border-white/10 bg-white/5">
              <div className="text-white/40 mb-2">
                <WatchIcon />
              </div>
              <span className="text-xs text-white/60 font-medium">
                Storefront Banner (Configure in Admin Banners)
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
