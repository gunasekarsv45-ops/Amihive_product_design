import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoutCautionModal } from '../../../components/Customer/Universal';

// Modular Coupons Components
import {
  CouponsHeader,
  CouponsPageContent,
  CouponsFooter,
} from '../../../components/Customer/Coupons';

import { useToast } from '../../../components/Customer/Profile/AccountShared';
import wishlistService from '../../../services/Customer/wishlistService';
import profileService from '../../../services/Customer/profileService';
import couponService from '../../../services/Customer/couponService';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';
import { useAuth } from '../../../context/AuthContext';
import { useAccountLayout } from '../../../components/Customer/Universal/ProfileLayout';

export default function Coupons() {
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
    points: 0,
  });
  const [offers, setOffers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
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

  // Synchronize live stats, offers and profile using .then(), .catch(), .finally()
  const fetchLiveStats = useCallback((signal) => {
    setIsLoading(true);

    // 1. Load active promotional offers / coupons (GET /api/offers)
    couponService
      .getActiveOffers({ signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setOffers(data);
        }
      })
      .catch((err) => {
        console.warn('Could not load offers:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });

    // 2. Load user profile & loyalty points + wishlist/cart (skipped when ProfileLayout handles them)
    if (!layoutCtx) {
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

      // 3. Wishlist and Cart count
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
    }
  }, [navigate, refreshCounts, layoutCtx]);

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveStats(controller.signal);

    if (layoutCtx) {
      return () => controller.abort();
    }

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
    sessionStorage.removeItem('amihive_auth');
    showToast('Signed out successfully.');
    setTimeout(() => {
      navigate('/login');
    }, 600);
  }, [navigate, showToast, logout]);

  if (layoutCtx) {
    return (
      <CouponsPageContent
        user={layoutCtx.user}
        coupons={offers}
        isLoading={isLoading}
        toast={layoutCtx.showToast}
        onSelectTab={layoutCtx.handleTabChange}
        onLogout={layoutCtx.handleRequestLogout}
      />
    );
  }

  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      {/* Coupons Master Header */}
      <CouponsHeader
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

      {/* Main Content Layout with Nav Sidebar and Coupons Panel */}
      <CouponsPageContent
        user={user}
        coupons={offers}
        isLoading={isLoading}
        toast={showToast}
        onSelectTab={handleTabChange}
        onLogout={handleRequestLogout}
      />

      {/* Coupons Footer */}
      <CouponsFooter onNavigateToCatalogue={() => navigate('/products')} />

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