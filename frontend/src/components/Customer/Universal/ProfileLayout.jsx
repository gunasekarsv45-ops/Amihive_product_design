import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import LogoutCautionModal from './LogoutCautionModal';
import AccountNav from '../Profile/AccountNav';
import { ACCOUNT_TABS, useToast } from '../Profile/AccountShared';
import profileService from '../../../services/Customer/profileService';
import wishlistService from '../../../services/Customer/wishlistService';
import securityService from '../../../services/Customer/securityService';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';
import { useAuth } from '../../../context/AuthContext';
import { isPanelRole, readStoredSession } from '../../../utils/roles';

// ─────────────────────────────────────────────────────────
// Context: tells nested PageContent components to skip their
// own AccountNav / AccountBreadcrumb / pt-wrapper.
// ─────────────────────────────────────────────────────────
export const AccountLayoutContext = createContext(null);

export function useAccountLayout() {
  return useContext(AccountLayoutContext);
}

// ─────────────────────────────────────────────────────────
// Derive current tab id from the current route pathname + search
// ─────────────────────────────────────────────────────────
function deriveTabId(location) {
  const p = location.pathname;
  const params = new URLSearchParams(location.search);

  if (p === '/account' || p === '/account-overview') return 'overview';
  if (p === '/profile') {
    const t = params.get('tab');
    return ACCOUNT_TABS.some((x) => x.id === t) ? t : 'profile';
  }
  if (p === '/orders' || p === '/my-orders') return 'orders';
  if (p === '/addresses' || p === '/manage-addresses' || p === '/address') return 'addresses';
  if (p === '/payments' || p === '/wallet' || p === '/payment-methods' || p === '/payments-wallet') return 'payments';
  if (p === '/coupons' || p === '/rewards' || p === '/coupons-rewards' || p === '/my-coupons') return 'coupons';
  if (p === '/notifications' || p === '/notification-preferences') return 'notifications';
  if (p === '/security' || p === '/login-security' || p === '/account-security') return 'security';
  return 'overview';
}

// ─────────────────────────────────────────────────────────
// ProfileLayout — persistent sidebar across all account pages
// ─────────────────────────────────────────────────────────
export default function ProfileLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [toastNode, showToast] = useToast();
  const { logout, refreshCounts } = useHeaderFooter();
  const { currentUser, sessionReady, refreshAccess } = useAuth();

  // If accessed by an Admin/Staff on shared routes (/orders, /payments, /coupons), bypass customer sidebar
  const storedRole = (() => {
    const sessionRole = readStoredSession()?.role;
    if (sessionRole) return sessionRole;
    try {
      return JSON.parse(localStorage.getItem('amihive_auth') || 'null')?.role || null;
    } catch {
      return null;
    }
  })();
  const isPanel = isPanelRole(storedRole) || isPanelRole(currentUser?.role);
  const bypassLayout = isPanel || !sessionReady || !currentUser?.token;

  // ── Current tab derived from URL ───────────────────────
  const currentTab = deriveTabId(location);

  // ── User state (shared with child routes via context) ──
  const [user, setUser] = useState({
    first: '',
    last: '',
    email: '',
    mobile: '',
    gender: '',
    since: '',
    points: 0,
  });
  const [profileLoading, setProfileLoading] = useState(true);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [showLogoutCaution, setShowLogoutCaution] = useState(false);

  // ── Pre-fill from AuthContext ──────────────────────────
  useEffect(() => {
    if (!currentUser) return;
    let first = '';
    let last = '';
    if (currentUser.name && typeof currentUser.name === 'string') {
      const parts = currentUser.name.trim().split(/\s+/);
      first = parts[0] || '';
      last = parts.slice(1).join(' ') || '';
    } else if (currentUser.email) {
      const raw = currentUser.email.split('@')[0];
      first = raw.replace(/[0-9._-]/g, ' ').trim() || '';
    }
    setUser((prev) => ({
      ...prev,
      first: first || prev.first,
      last: last || prev.last,
      email: currentUser.email || prev.email,
    }));
  }, [currentUser]);

  // ── Shared data fetcher ────────────────────────────────
  const fetchLiveStats = useCallback((signal) => {
    if (bypassLayout) return;
    setProfileLoading(true);
    setWishlistLoading(true);

    profileService
      .getProfile({ signal })
      .then((data) => {
        if (data) {
          let first = '';
          let last = '';
          if (data.name && typeof data.name === 'string') {
            const parts = data.name.trim().split(/\s+/);
            first = parts[0] || '';
            last = parts.slice(1).join(' ') || '';
          }
          const g = String(data.gender || '').trim().toUpperCase();
          const gender = ['MALE', 'FEMALE', 'PREFER_NOT_TO_SAY'].includes(g) ? g : (g === 'OTHER' ? 'PREFER_NOT_TO_SAY' : '');
          setUser((prev) => ({
            ...prev,
            first: first || prev.first,
            last: last || prev.last,
            name: data.name || prev.name,
            email: data.email || prev.email,
            mobile: data.mobile || prev.mobile,
            gender: gender || prev.gender,
            country: data.country || prev.country,
            memberSince: data.memberSince || prev.memberSince,
            since: data.memberSince || prev.since,
            points: data.points ?? data.rewardPoints ?? prev.points ?? 0,
          }));
        }
      })
      .catch((err) => {
        if (err?.status === 401 || err?.raw?.response?.status === 401) {
          sessionStorage.removeItem('amihive_auth');
          navigate('/login');
        }
      })
      .finally(() => {
        setProfileLoading(false);
      });

    refreshCounts();
    wishlistService
      .getWishlist({ signal })
      .then((items) => {
        if (Array.isArray(items)) setWishlistItems(items);
      })
      .catch((err) => {
        if (err?.status === 401 || err?.raw?.response?.status === 401) {
          sessionStorage.removeItem('amihive_auth');
          navigate('/login');
        }
      })
      .finally(() => {
        setWishlistLoading(false);
      });
  }, [navigate, refreshCounts, bypassLayout]);

  useEffect(() => {
    if (bypassLayout) return;
    const controller = new AbortController();
    fetchLiveStats(controller.signal);

    const onChanged = () => fetchLiveStats();
    window.addEventListener('amihive:wishlist-changed', onChanged);
    window.addEventListener('amihive:cart-changed', onChanged);
    window.addEventListener('amihive:profile-changed', onChanged);

    return () => {
      controller.abort();
      window.removeEventListener('amihive:wishlist-changed', onChanged);
      window.removeEventListener('amihive:cart-changed', onChanged);
      window.removeEventListener('amihive:profile-changed', onChanged);
    };
  }, [fetchLiveStats]);

  // ── Tab navigation ─────────────────────────────────────
  const handleTabChange = useCallback((id) => {
    if (id === 'overview') navigate('/account');
    else if (id === 'wishlist') navigate('/profile?tab=wishlist', { replace: false });
    else if (id === 'orders') navigate('/orders');
    else if (id === 'addresses') navigate('/addresses');
    else if (id === 'payments') navigate('/payments');
    else if (id === 'coupons') navigate('/coupons');
    else if (id === 'notifications') navigate('/notifications');
    else if (id === 'security') navigate('/security');
    else navigate(`/profile?tab=${id}`, { replace: true });
  }, [navigate]);

  // ── Logout ─────────────────────────────────────────────
  const handleRequestLogout = useCallback(() => {
    setShowLogoutCaution(true);
  }, []);

  const handleConfirmLogout = useCallback(() => {
    setShowLogoutCaution(false);
    logout();
    securityService
      .logout()
      .then(() => showToast('Signed out successfully.'))
      .catch(() => showToast('Signed out.'))
      .finally(() => {
        setTimeout(() => navigate('/login'), 500);
      });
  }, [navigate, showToast, logout]);

  // ── Context value passed to child pages ────────────────
  const contextValue = {
    user,
    setUser,
    profileLoading,
    wishlistItems,
    setWishlistItems,
    wishlistLoading,
    showToast,
    handleTabChange,
    handleRequestLogout,
    fetchLiveStats,
    refreshAccess,
    navigate,
  };

  if (bypassLayout) {
    return <Outlet />;
  }

  return (
    <>
      <div className="sx-root ac-root w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
        <main className="sx-wrap ac-layout pt-1 sm:pt-2">
          {/* Persistent sidebar + inline breadcrumb — stays sticky when scrolling right-side content */}
          <AccountNav
            user={user}
            currentTab={currentTab}
            onSelectTab={handleTabChange}
            onLogout={handleRequestLogout}
            showInlineBreadcrumb={true}
          />

          {/* Only the content panel swaps on navigation */}
          <AccountLayoutContext.Provider value={contextValue}>
            <div className="ac-panel">
              <Outlet />
            </div>
          </AccountLayoutContext.Provider>
        </main>
      </div>

      {/* Persistent logout modal */}
      <LogoutCautionModal
        isOpen={showLogoutCaution}
        onClose={() => setShowLogoutCaution(false)}
        onConfirm={handleConfirmLogout}
      />

      {/* Persistent toast */}
      {toastNode}
    </>
  );
}
