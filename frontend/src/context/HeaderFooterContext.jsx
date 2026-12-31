import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { homeService } from "../services/Customer/homeService";
import { homeContentService } from "../services/Customer/homeContentService";
import {
  getWishlistCount,
  getCartCount,
} from "../services/Customer/productListService";
import { notificationService } from "../services/Customer/notificationService";
import { useAuth } from "./AuthContext";
import { getGuestWishlistCount, getGuestCartCount } from "../utils/guestStorage";

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────
function hasAuthToken() {
  try {
    const sessionAuth = JSON.parse(sessionStorage.getItem("amihive_auth") || "null");
    const localAuth = JSON.parse(localStorage.getItem("amihive_auth") || "null");
    return Boolean(
      sessionAuth?.token ||
      localAuth?.token ||
      sessionStorage.getItem("token") ||
      localStorage.getItem("token")
    );
  } catch {
    return Boolean(sessionStorage.getItem("token") || localStorage.getItem("token"));
  }
}

function deriveName(user) {
  if (user?.name && typeof user.name === "string" && user.name.trim()) {
    return user.name.trim();
  }
  const email = user?.email || "";
  if (email) {
    const raw = email.split("@")[0] || "";
    const clean = raw.replace(/[0-9]/g, "").replace(/[._-]/g, " ").trim();
    return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : raw;
  }
  return "User";
}

// ─────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────
const HeaderFooterContext = createContext(null);

export function HeaderFooterProvider({ children }) {
  // Name / email / role come from the API through AuthContext (memory only)
  const { currentUser, refreshAccess } = useAuth();

  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [storeInfo, setStoreInfo] = useState(null);
  const [categories, setCategories] = useState([]);
  const [announcementContent, setAnnouncementContent] = useState([]);

  const auth = useMemo(() => {
    const loggedIn = Boolean(currentUser?.token) && hasAuthToken();
    if (!loggedIn) {
      return { isLoggedIn: false, userName: "", userEmail: "", userRole: "", user: null };
    }
    return {
      isLoggedIn: true,
      userName: deriveName(currentUser),
      userEmail: currentUser?.email || "",
      userRole: currentUser?.role || "USER",
      user: currentUser,
    };
  }, [currentUser]);

  // Re-load auth info from the API
  const refreshAuth = useCallback(() => {
    return refreshAccess();
  }, [refreshAccess]);

  // Refresh wishlist, cart & notification counts from API (or guest storage)
  const refreshCounts = useCallback(() => {
    if (!hasAuthToken()) {
      setWishlistCount(getGuestWishlistCount());
      setCartCount(getGuestCartCount());
      setNotificationCount(0);
      return Promise.resolve();
    }
    return Promise.all([
      getWishlistCount().catch(() => 0),
      getCartCount().catch(() => 0),
      notificationService.getUnreadCount().catch(() => 0),
    ])
      .then(([wl, cart, notif]) => {
        setWishlistCount(typeof wl === "number" ? wl : 0);
        setCartCount(typeof cart === "number" ? cart : 0);
        setNotificationCount(typeof notif === "number" ? notif : 0);
      })
      .catch(() => {
        setWishlistCount(0);
        setCartCount(0);
        setNotificationCount(0);
      });
  }, []);

  // Logout helper (clears storage; AuthContext drops the in-memory user
  // when it hears the auth-changed event)
  const logout = useCallback(() => {
    sessionStorage.removeItem("amihive_auth");
    sessionStorage.removeItem("token");
    localStorage.removeItem("amihive_auth");
    localStorage.removeItem("token");
    setWishlistCount(0);
    setCartCount(0);
    setNotificationCount(0);
    window.dispatchEvent(new Event("amihive:auth-changed"));
    window.dispatchEvent(new Event("amihive:wishlist-changed"));
    window.dispatchEvent(new Event("amihive:cart-changed"));
    window.dispatchEvent(new Event("amihive:notifications-changed"));
  }, []);

  // Initial data fetch + global event listeners
  useEffect(() => {
    const controller = new AbortController();
    const opts = { signal: controller.signal };

    refreshCounts();

    homeService
      .getStoreInfo(opts)
      .then((data) => {
        if (data && typeof data === "object") setStoreInfo(data);
      })
      .catch(() => {});

    homeService
      .getCategories(opts)
      .then((cats) => {
        if (Array.isArray(cats)) setCategories(cats);
      })
      .catch(() => {});

    // 1. Fetch live admin-managed banner for "Infinite Carousel at Top of Page" (Top Ticker)
    homeService
      .getBanners({ placement: "Infinite Carousel at Top of Page", device: "All", ...opts })
      .then((banners) => {
        if (Array.isArray(banners) && banners.length > 0 && banners[0]?.title) {
          const raw = banners[0].title;
          const phrases = raw.split(/•|\|/).map((s) => s.trim()).filter(Boolean);
          const mapped = (phrases.length > 0 ? phrases : [raw]).map((text) => {
            const t = text.toLowerCase();
            let icon = "check";
            if (t.includes("deliver") || t.includes("ship")) icon = "truck";
            else if (t.includes("return")) icon = "rotate";
            else if (t.includes("craft") || t.includes("authentic") || t.includes("ledger")) icon = "shield";
            else if (t.includes("atelier") || t.includes("certified")) icon = "badge";
            return { title: text, icon };
          });
          setAnnouncementContent(mapped);
        } else {
          // Fallback to homeContentService if no banner is published
          homeContentService
            .getContent("announcement", opts)
            .then((items) => {
              if (Array.isArray(items)) setAnnouncementContent(items);
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        homeContentService
          .getContent("announcement", opts)
          .then((items) => {
            if (Array.isArray(items)) setAnnouncementContent(items);
          })
          .catch(() => {});
      });

    const onChanged = () => {
      refreshCounts();
    };

    window.addEventListener("amihive:cart-changed", onChanged);
    window.addEventListener("amihive:wishlist-changed", onChanged);
    window.addEventListener("amihive:notifications-changed", onChanged);
    window.addEventListener("amihive:auth-changed", onChanged);
    window.addEventListener("storage", onChanged);
    window.addEventListener("focus", onChanged);

    return () => {
      controller.abort();
      window.removeEventListener("amihive:cart-changed", onChanged);
      window.removeEventListener("amihive:wishlist-changed", onChanged);
      window.removeEventListener("amihive:notifications-changed", onChanged);
      window.removeEventListener("amihive:auth-changed", onChanged);
      window.removeEventListener("storage", onChanged);
      window.removeEventListener("focus", onChanged);
    };
  }, [refreshCounts]);

  return (
    <HeaderFooterContext.Provider
      value={{
        // Auth (from the API, memory only)
        isLoggedIn: auth.isLoggedIn,
        userName: auth.userName,
        userEmail: auth.userEmail,
        userRole: auth.userRole,
        user: auth.user,
        refreshAuth,
        logout,
        // Counts
        wishlistCount,
        cartCount,
        notificationCount,
        refreshCounts,
        // Store data
        storeInfo,
        categories,
        announcementContent,
      }}
    >
      {children}
    </HeaderFooterContext.Provider>
  );
}

export function useHeaderFooter() {
  const ctx = useContext(HeaderFooterContext);
  if (!ctx) {
    // Safe fallback when used outside the provider (e.g. storybook, tests)
    return {
      isLoggedIn: false,
      userName: "",
      userEmail: "",
      userRole: "",
      user: null,
      refreshAuth: () => {},
      logout: () => {},
      wishlistCount: 0,
      cartCount: 0,
      notificationCount: 0,
      refreshCounts: () => {},
      storeInfo: null,
      categories: [],
      announcementContent: [],
    };
  }
  return ctx;
}

export const useHeader = useHeaderFooter;
export const useHeaderContext = useHeaderFooter;

export default HeaderFooterContext;