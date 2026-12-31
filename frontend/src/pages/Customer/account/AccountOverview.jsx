import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoutCautionModal } from '../../../components/Customer/Universal';

// Modular AccountOverview Components
import {
  AccountOverviewHeader,
  AccountOverviewPageContent,
  AccountOverviewFooter,
} from '../../../components/Customer/AccountOverview';

import { useToast } from '../../../components/Customer/Profile/AccountShared';
import wishlistService from '../../../services/Customer/wishlistService';
import profileService from '../../../services/Customer/profileService';
import securityService from '../../../services/Customer/securityService';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';
import { useAuth } from '../../../context/AuthContext';
import { useAccountLayout } from '../../../components/Customer/Universal/ProfileLayout';

export default function AccountOverview() {
  const layoutCtx = useAccountLayout();
  const navigate = useNavigate();
  const [toastNode, showToast] = useToast();
  const { cartCount, wishlistCount: ctxWishlistCount, logout, refreshCounts } = useHeaderFooter();
  const { currentUser } = useAuth();

  const [user, setUser] = useState({
    first: '',
    last: '',
    email: '',
    mobile: '',
    gender: '',
    since: '',
  });
  const [wishlistItems, setWishlistItems] = useState([]);
  const [showLogoutCaution, setShowLogoutCaution] = useState(false);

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
  }, [currentUser]);

  // Synchronize live profile info, wishlist items and cart count from backend using .then(), .catch(), .finally()
  const fetchLiveStats = useCallback((signal) => {
    // 1. GET /api/profile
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
      });

    // 2. Wishlist and Cart count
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
      });
  }, [navigate, refreshCounts]);

  useEffect(() => {
    if (layoutCtx) return;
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

  if (layoutCtx) {
    return (
      <AccountOverviewPageContent
        user={layoutCtx.user}
        wishCount={layoutCtx.wishlistItems.length}
        orderCount={0}
        couponCount={0}
        points={layoutCtx.user?.points || 0}
        latestOrder={null}
        recommendedProducts={[]}
        onSelectTab={layoutCtx.handleTabChange}
        onLogout={layoutCtx.handleRequestLogout}
        onNavigate={layoutCtx.navigate}
      />
    );
  }

  const handleTabChange = useCallback((id) => {
    if (id === 'overview') {
      navigate('/account');
    } else if (id === 'wishlist') {
      navigate('/profile?tab=wishlist');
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
      navigate(`/profile?tab=${id}`);
    }
  }, [navigate]);

  const handleRequestLogout = useCallback(() => {
    setShowLogoutCaution(true);
  }, []);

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

  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      {/* Account Overview Master Header */}
      <AccountOverviewHeader
        cartCount={cartCount}
        wishlistCount={wishlistItems.length || ctxWishlistCount}
        onNavigateHome={() => navigate('/home')}
        onNavigateToCatalogue={() => navigate('/products')}
        onNavigateToCart={() => navigate('/cart')}
        onNavigateToWishlist={() => navigate('/profile?tab=wishlist')}
        onNavigateToSettings={() => navigate('/account')}
        onNavigateToProfile={() => navigate('/profile?tab=profile')}
        onNavigateToHelp={() => navigate('/help')}
        onLogout={handleRequestLogout}
      />

      {/* Main Content Layout with Nav Sidebar and Overview Panels */}
      <AccountOverviewPageContent
        user={user}
        wishCount={wishlistItems.length}
        orderCount={0}
        couponCount={0}
        points={user.points || 0}
        latestOrder={null}
        recommendedProducts={[]}
        onSelectTab={handleTabChange}
        onLogout={handleRequestLogout}
        onNavigate={navigate}
      />

      {/* Account Overview Footer */}
      <AccountOverviewFooter onNavigateToCatalogue={() => navigate('/products')} />

      {/* Logout Confirmation Caution Modal */}
      <LogoutCautionModal
        isOpen={showLogoutCaution}
        onClose={() => setShowLogoutCaution(false)}
        onConfirm={handleConfirmLogout}
      />

      {/* Dynamic Toast Feedback */}
      {toastNode}
    </div>
  );
}