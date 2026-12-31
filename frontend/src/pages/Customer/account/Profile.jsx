import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CustomerHeader, MasterFooter, LogoutCautionModal } from '../../../components/Customer/Universal';

// Modular Account Components
import {
  AccountBreadcrumb,
  AccountNav,
  AccountOverview,
  AccountProfile,
  AccountOrders,
  AccountAddresses,
  AccountPayments,
  AccountWishlist,
  AccountCoupons,
  AccountNotifications,
  AccountSecurity,
  useToast,
  ACCOUNT_TABS,
} from '../../../components/Customer/Profile';

import wishlistService from '../../../services/Customer/wishlistService';
import profileService from '../../../services/Customer/profileService';
import securityService from '../../../services/Customer/securityService';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';
import { useAuth } from '../../../context/AuthContext';
import { useAccountLayout } from '../../../components/Customer/Universal/ProfileLayout';

// CHANGED: maps any gender value to the backend enum (MALE | FEMALE | PREFER_NOT_TO_SAY)
const normalizeGender = (g) => {
  const v = String(g || '').trim().toUpperCase();
  if (v === 'OTHER') return 'PREFER_NOT_TO_SAY';
  return ['MALE', 'FEMALE', 'PREFER_NOT_TO_SAY'].includes(v) ? v : '';
};

export default function Profile() {
  const layoutCtx = useAccountLayout();
  const routerNavigate = useNavigate();
  const navigate = layoutCtx?.navigate || routerNavigate;
  const location = useLocation();
  const [ownToastNode, ownShowToast] = useToast();
  const showToast = layoutCtx?.showToast || ownShowToast;
  const toastNode = layoutCtx ? null : ownToastNode;

  // Read initial tab from URL query (?tab=...), defaulting to profile information
  const activeTabId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('tab');
    return ACCOUNT_TABS.some((x) => x.id === t) ? t : 'profile';
  }, [location.search]);

  const [tab, setTab] = useState(activeTabId);
  const { cartCount, logout, refreshCounts } = useHeaderFooter();
  const { currentUser, refreshAccess } = useAuth();

  // Always call hooks unconditionally; select layout context values when inside ProfileLayout
  const [ownUser, setOwnUser] = useState({
    first: '',
    last: '',
    email: '',
    mobile: '',
    gender: '',
    since: '',
  });
  const user = layoutCtx?.user || ownUser;
  const setUser = layoutCtx?.setUser || setOwnUser;

  const [ownWishlistItems, setOwnWishlistItems] = useState([]);
  const [ownWishlistLoading, setOwnWishlistLoading] = useState(true);
  const [ownProfileLoading, setOwnProfileLoading] = useState(true);
  const wishlistItems = layoutCtx ? layoutCtx.wishlistItems : ownWishlistItems;
  const setWishlistItems = layoutCtx ? layoutCtx.setWishlistItems : setOwnWishlistItems;
  const wishlistLoading = layoutCtx ? layoutCtx.wishlistLoading : ownWishlistLoading;
  const profileLoading = layoutCtx ? layoutCtx.profileLoading : ownProfileLoading;
  const setProfileLoading = setOwnProfileLoading;
  const setWishlistLoading = setOwnWishlistLoading;
  const [showLogoutCaution, setShowLogoutCaution] = useState(false);

  // Sync tab with URL changes
  useEffect(() => {
    setTab(activeTabId);
  }, [activeTabId]);

  // Pre-fill name/email from the signed-in user (loaded from the API, not storage)
  useEffect(() => {
    if (layoutCtx || !currentUser) return;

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
  }, [currentUser, layoutCtx]);

  // Synchronize live profile info, wishlist items and cart count from backend
  const fetchLiveStats = useCallback((signal) => {
    // Skip if ProfileLayout already manages this data
    if (layoutCtx) return;

    setProfileLoading(true);
    setWishlistLoading(true);

    // Fetch Profile via GET /api/profile using .then(), .catch(), .finally()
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
          setUser((prev) => ({
            ...prev,
            first: first || prev.first,
            last: last || prev.last,
            name: data.name || prev.name,
            email: data.email || prev.email,
            mobile: data.mobile || prev.mobile,
            gender: normalizeGender(data.gender) || prev.gender, // CHANGED: read gender from backend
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

    // Fetch Wishlist and Cart Count using .then(), .catch(), .finally()
    refreshCounts();
    wishlistService
      .getWishlist({ signal })
      .then((items) => {
        if (Array.isArray(items)) {
          setWishlistItems(items);
        }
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
  }, [navigate, refreshCounts, layoutCtx]);

  useEffect(() => {
    if (layoutCtx) return; // ProfileLayout handles this
    const controller = new AbortController();
    fetchLiveStats(controller.signal);

    const onWishlistChanged = () => fetchLiveStats();
    const onCartChanged = () => fetchLiveStats();
    window.addEventListener('amihive:wishlist-changed', onWishlistChanged);
    window.addEventListener('amihive:cart-changed', onCartChanged);

    return () => {
      controller.abort();
      window.removeEventListener('amihive:wishlist-changed', onWishlistChanged);
      window.removeEventListener('amihive:cart-changed', onCartChanged);
    };
  }, [fetchLiveStats, layoutCtx]);

  const ownHandleTabChange = useCallback((id) => {
    if (id === 'overview') {
      navigate('/account');
    } else if (id === 'wishlist') {
      setTab('wishlist');
      navigate('/profile?tab=wishlist', { replace: false });
    } else if (id === 'orders') {
      navigate('/orders');
    } else if (id === 'addresses') {
      navigate('/addresses');
    } else if (id === 'payments') {
      navigate('/payments');
    } else if (id === 'coupons') {
      navigate('/coupons');
    } else if (id === 'notifications') {
      navigate('/notifications');
    } else if (id === 'security') {
      navigate('/security');
    } else {
      setTab(id);
      navigate(`/profile?tab=${id}`, { replace: true });
    }
  }, [navigate]);
  const handleTabChange = layoutCtx?.handleTabChange || ownHandleTabChange;

  /**
   * Endpoint 2: PUT /api/profile
   * Saves customer name, gender and/or mobile using .then(), .catch(), .finally()
   */
  const handleProfileSaved = (title, vals) => {
    let payload = {};

    if (title === 'Personal information') {
      const first = (vals.first !== undefined ? vals.first : user.first).trim();
      const last = (vals.last !== undefined ? vals.last : user.last).trim();
      const fullName = [first, last].filter(Boolean).join(' ').trim().slice(0, 100);
      const gender = normalizeGender(vals.gender !== undefined ? vals.gender : user.gender);

      payload = {
        name: fullName,
        mobile: null, // null = unchanged as per backend spec
        ...(gender ? { gender } : {}), // CHANGED: gender is now sent to the backend
      };
    } else if (title === 'Mobile number') {
      const rawMobile = vals.mobile !== undefined ? vals.mobile.trim() : '';
      payload = {
        name: null, // null = unchanged as per backend spec
        mobile: rawMobile, // blank mobile clears field as per backend spec
      };
    } else {
      // Local client update
      setUser((u) => ({ ...u, ...vals }));
      showToast(`${title} updated successfully.`);
      return Promise.resolve();
    }

    const doRefreshAccess = layoutCtx?.refreshAccess || refreshAccess;

    return profileService
      .updateProfile(payload)
      .then((res) => {
        const updatedName = res?.name || payload.name || '';
        let newFirst = '';
        let newLast = '';
        if (updatedName) {
          const parts = updatedName.trim().split(/\s+/);
          newFirst = parts[0] || '';
          newLast = parts.slice(1).join(' ') || '';
        }

        const newMobile =
          res?.mobile !== undefined
            ? res.mobile
            : payload.mobile !== null
            ? payload.mobile
            : user.mobile;

        setUser((prev) => ({
          ...prev,
          ...vals,
          first: newFirst || prev.first,
          last: newLast || prev.last,
          name: updatedName || prev.name,
          mobile: newMobile,
          // CHANGED: refresh gender from the response, falling back to what we sent
          gender: normalizeGender(res?.gender) || payload.gender || prev.gender,
        }));

        // Name / mobile are no longer written to browser storage.
        // Reload the signed-in user from the API so the header shows the new name.
        doRefreshAccess();

        window.dispatchEvent(new Event('amihive:profile-changed'));
        showToast(`${title} updated successfully.`);
        return res;
      })
      .catch((err) => {
        if (err?.status === 401 || err?.raw?.response?.status === 401) {
          sessionStorage.removeItem('amihive_auth');
          navigate('/login');
          return;
        }
        const errorMsg =
          err?.message ||
          err?.raw?.response?.data?.message ||
          `Failed to update ${title.toLowerCase()}. Please try again.`;
        showToast(errorMsg);
        return Promise.reject(err);
      })
      .finally(() => {
        // Save operation complete
      });
  };

  // Endpoint 5: DELETE /wishlist/{productId}
  const handleRemoveWishlist = (id) => {
    const targetId = typeof id === 'object' ? (id.productId || id.id) : id;
    // Optimistic UI update
    setWishlistItems((prev) =>
      prev.filter((x) => (typeof x === 'object' ? (x.productId || x.id) !== targetId : x !== targetId))
    );
    showToast('Removed from your wishlist.');

    wishlistService
      .removeFromWishlist(targetId)
      .then(() => {
        window.dispatchEvent(new Event('amihive:wishlist-changed'));
      })
      .catch((err) => {
        if (err.status === 401 || err.raw?.response?.status === 401) {
          sessionStorage.removeItem('amihive_auth');
          navigate('/login');
          return;
        }
        if (layoutCtx) layoutCtx.fetchLiveStats();
        else fetchLiveStats();
        const message =
          err.message ||
          err.raw?.response?.data?.message ||
          'Could not remove item from wishlist.';
        showToast(message);
      })
      .finally(() => {
        // Completed wishlist removal
      });
  };

  // Endpoint 6: POST /wishlist/{productId}/move-to-cart (Note 6)
  const handleMoveToCart = (product) => {
    const targetId = product.productId || product.id;
    return wishlistService
      .moveToCart(targetId)
      .then((cartRes) => {
        const count =
          cartRes?.itemCount !== undefined
            ? cartRes.itemCount
            : cartRes?.data?.itemCount !== undefined
            ? cartRes.data.itemCount
            : cartCount + 1;

        refreshCounts();
        window.dispatchEvent(new Event('amihive:cart-changed'));
        window.dispatchEvent(new Event('amihive:wishlist-changed'));
        // Navigate directly to the Cart page after the "Added!" animation displays
        setTimeout(() => {
          setWishlistItems((prev) =>
            prev.filter((x) => (typeof x === 'object' ? (x.productId || x.id) !== targetId : x !== targetId))
          );
          navigate('/cart');
        }, 1000);

        return cartRes;
      })
      .catch((err) => {
        if (err.status === 401 || err.raw?.response?.status === 401) {
          sessionStorage.removeItem('amihive_auth');
          navigate('/login');
          return;
        }
        if (err.status === 404 || err.raw?.response?.status === 404) {
          // 404: Product is not in your wishlist (already removed, refresh the list)
          if (layoutCtx) layoutCtx.fetchLiveStats();
          else fetchLiveStats();
        }
        const message =
          err.message ||
          err.raw?.response?.data?.message ||
          'Could not move item to cart.';
        showToast(message);
        throw err;
      })
      .finally(() => {
        // Completed move to cart
      });
  };

  const ownHandleRequestLogout = useCallback(() => {
    setShowLogoutCaution(true);
  }, []);
  const handleRequestLogout = layoutCtx?.handleRequestLogout || ownHandleRequestLogout;

  const handleConfirmLogout = useCallback(() => {
    setShowLogoutCaution(false);
    logout();
    securityService
      .logout()
      .then(() => {
        showToast('Signed out successfully.');
      })
      .catch(() => {
        showToast('Signed out.');
      })
      .finally(() => {
        setTimeout(() => {
          navigate('/login');
        }, 500);
      });
  }, [navigate, showToast, logout]);

  // ── Content panel (shared between standalone and layout modes) ──
  const contentPanel = (
    <>
      {tab === 'overview' && (
        <AccountOverview
          user={user}
          onGoTab={handleTabChange}
          wishCount={wishlistItems.length}
          orderCount={0}
          couponCount={0}
          points={user.points || 0}
          latestOrder={null}
          recommendedProducts={[]}
          toast={showToast}
          onNavigate={navigate}
        />
      )}

      {tab === 'profile' && (
        <AccountProfile user={user} onSaved={handleProfileSaved} loading={profileLoading} />
      )}

      {tab === 'orders' && (
        <AccountOrders toast={showToast} onNavigate={navigate} />
      )}

      {tab === 'addresses' && (
        <AccountAddresses toast={showToast} />
      )}

      {tab === 'payments' && (
        <AccountPayments toast={showToast} />
      )}

      {tab === 'wishlist' && (
        <AccountWishlist
          items={wishlistItems}
          loading={wishlistLoading}
          onRemove={handleRemoveWishlist}
          onAddCart={handleMoveToCart}
          onNavigate={navigate}
        />
      )}

      {tab === 'coupons' && (
        <AccountCoupons toast={showToast} />
      )}

      {tab === 'notifications' && (
        <AccountNotifications toast={showToast} />
      )}

      {tab === 'security' && (
        <AccountSecurity user={user} toast={showToast} />
      )}
    </>
  );

  // ── When inside ProfileLayout, render only the content panel ──
  if (layoutCtx) {
    return contentPanel;
  }

  // ── Standalone mode (fallback, same as before) ──
  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      <CustomerHeader
        cartCount={cartCount}
        wishlistCount={wishlistItems.length}
        activeCategory="profile"
        showNavStrip={false}
        showCategories={false}
        theme="variant5"
        onNavigateHome={() => navigate('/home')}
        onNavigateToCatalogue={() => navigate('/products')}
        onNavigateToCart={() => navigate('/cart')}
        onNavigateToWishlist={() => handleTabChange('wishlist')}
        onNavigateToSettings={() => navigate('/account')}
        onNavigateToProfile={() => handleTabChange('profile')}
        onNavigateToHelp={() => navigate('/help')}
        onLogout={handleRequestLogout}
      />

      <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
        <AccountBreadcrumb currentTab={tab} onSelectTab={handleTabChange} />

        <main className="sx-wrap ac-layout pt-1 sm:pt-2">
          <AccountNav
            user={user}
            currentTab={tab}
            onSelectTab={handleTabChange}
            onLogout={handleRequestLogout}
          />

          <div className="ac-panel" key={tab}>
            {contentPanel}
          </div>
        </main>
      </div>

      <MasterFooter onNavigateToCatalogue={() => navigate('/products')} />

      <LogoutCautionModal
        isOpen={showLogoutCaution}
        onClose={() => setShowLogoutCaution(false)}
        onConfirm={handleConfirmLogout}
      />

      {toastNode}
    </div>
  );
}