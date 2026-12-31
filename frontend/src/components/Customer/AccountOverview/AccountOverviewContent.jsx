import React, { useState, useEffect } from 'react';
import { PanelHead } from '../Profile/AccountShared';
import AccountOverviewWelcome from './AccountOverviewWelcome';
import AccountOverviewTiles from './AccountOverviewTiles';
import AccountOverviewLatestOrder from './AccountOverviewLatestOrder';
import AccountOverviewRecommended from './AccountOverviewRecommended';
import AccountOverviewHelp from './AccountOverviewHelp';
import profileService from '../../../services/Customer/profileService';
import wishlistService from '../../../services/Customer/wishlistService';
import couponService from '../../../services/Customer/couponService';

export default function AccountOverviewContent({
  user: propUser,
  wishCount: propWishCount,
  orderCount: propOrderCount,
  couponCount: propCouponCount,
  points: propPoints,
  latestOrder: propLatestOrder,
  recommendedProducts: propRecommendedProducts,
  onGoTab,
  onTrackPackage,
  onProductClick,
  onNavigate,
}) {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [liveWishCount, setLiveWishCount] = useState(0);
  const [liveCouponCount, setLiveCouponCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);

    // Endpoint 1: GET /api/profile using .then(), .catch(), .finally()
    profileService
      .getProfile({ signal: controller.signal })
      .then((data) => {
        if (data) {
          setProfile(data);
        }
      })
      .catch((err) => {
        console.warn('Could not load profile from /api/profile:', err);
      });

    // Endpoint 2: GET /api/orders (Latest order = orders[0]) using .then(), .catch(), .finally()
    profileService
      .getOrders({ signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch((err) => {
        console.warn('Could not load orders from /api/orders:', err);
      });

    // Endpoint 3: GET /api/wishlist/count using .then(), .catch(), .finally()
    wishlistService
      .getWishlistCount({ signal: controller.signal })
      .then((count) => {
        if (typeof count === 'number') {
          setLiveWishCount(count);
        }
      })
      .catch((err) => {
        console.warn('Could not load wishlist count:', err);
      });

    // Endpoint 4: GET /api/offers using .then(), .catch(), .finally()
    couponService
      .getActiveOffers({ signal: controller.signal })
      .then((offers) => {
        if (Array.isArray(offers)) {
          setLiveCouponCount(offers.length);
        }
      })
      .catch((err) => {
        console.warn('Could not load offers count:', err);
      });

    // Endpoint 5: GET /api/home/recommended (public) using .then(), .catch(), .finally()
    profileService
      .getRecommended(4, { signal: controller.signal })
      .then((items) => {
        const list = Array.isArray(items) ? items : Array.isArray(items?.data) ? items.data : [];
        setRecommended(list);
      })
      .catch((err) => {
        console.warn('Could not load recommended items for overview:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  const handleTrackPackage = (orderId) => {
    const numericId = typeof orderId === 'object'
      ? (orderId?.id != null ? orderId.id : String(orderId?.orderNumber || '').replace(/^AMH-?/i, ''))
      : String(orderId).replace(/^AMH-?/i, '');
    if (onTrackPackage) {
      onTrackPackage(numericId);
    } else if (onNavigate) {
      onNavigate(`/track/${numericId}`);
    } else {
      window.location.href = `/track/${numericId}`;
    }
  };

  const handleProductClick = (productId) => {
    if (onProductClick) {
      onProductClick(productId);
    } else if (onNavigate) {
      onNavigate(`/product/${productId}`);
    } else {
      window.location.href = `/product/${productId}`;
    }
  };

  // Derive final user data: Combine profile endpoint data with session/prop user
  const effectiveUser = {
    ...propUser,
    first: profile?.name ? profile.name.trim().split(/\s+/)[0] : (propUser?.first || ''),
    last: profile?.name ? profile.name.trim().split(/\s+/).slice(1).join(' ') : (propUser?.last || ''),
    name: profile?.name || propUser?.name || '',
    email: profile?.email || propUser?.email || '',
    mobile: profile?.mobile || propUser?.mobile || '',
    country: profile?.country || propUser?.country || '',
    memberSince: profile?.memberSince || propUser?.memberSince || propUser?.since || '',
    since: profile?.memberSince || propUser?.since || '',
  };

  const effectiveOrderCount =
    typeof propOrderCount === 'number' && propOrderCount > 0
      ? propOrderCount
      : profile?.orderCount !== undefined
      ? Number(profile.orderCount) || 0
      : orders.length;

  const effectiveWishCount =
    typeof propWishCount === 'number' && propWishCount > 0
      ? propWishCount
      : profile?.wishlistCount !== undefined
      ? Number(profile.wishlistCount) || 0
      : liveWishCount;

  const effectivePoints =
    typeof propPoints === 'number'
      ? propPoints
      : profile?.points !== undefined
      ? Number(profile.points) || 0
      : profile?.rewardPoints !== undefined
      ? Number(profile.rewardPoints) || 0
      : propUser?.points !== undefined
      ? Number(propUser.points) || 0
      : propUser?.rewardPoints !== undefined
      ? Number(propUser.rewardPoints) || 0
      : 0;

  const effectiveLatestOrder = propLatestOrder || (orders.length > 0 ? orders[0] : null);
  const effectiveRecommended = propRecommendedProducts?.length > 0 ? propRecommendedProducts : recommended;

  return (
    <>
      {isLoading ? (
        <>
          <PanelHead
            title="Account overview"
            text="Manage your orders, addresses, payments and preferences from one place."
          />
          <div className="flex flex-col gap-6 animate-pulse pt-2">
            {/* 3 Metric Summary Cards Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col gap-2.5 shadow-xs">
                  <div className="w-6 h-6 rounded-md bg-gray-200" />
                  <div className="h-7 w-20 rounded-md bg-gray-200" />
                  <div className="h-3.5 w-28 rounded bg-gray-100" />
                </div>
              ))}
            </div>

            {/* Profile Overview Card Skeleton */}
            <div className="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col gap-4 shadow-xs">
              <div className="h-5 w-44 rounded-md bg-gray-200" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-4 w-3/4 rounded bg-gray-100" />
                <div className="h-4 w-2/3 rounded bg-gray-100" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
                <div className="h-4 w-3/5 rounded bg-gray-100" />
              </div>
            </div>

            {/* Recent Orders Card Skeleton */}
            <div className="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col gap-4 shadow-xs">
              <div className="h-5 w-36 rounded-md bg-gray-200" />
              <div className="h-20 w-full rounded-xl bg-gray-50 border border-gray-200" />
            </div>
          </div>
        </>
      ) : (
        <>
          <AccountOverviewWelcome
            user={effectiveUser}
            wishCount={effectiveWishCount}
            orderCount={effectiveOrderCount}
            couponCount={typeof propCouponCount === 'number' && propCouponCount > 0 ? propCouponCount : liveCouponCount}
            points={effectivePoints}
          />
          <AccountOverviewTiles onGoTab={onGoTab} />
          <AccountOverviewLatestOrder
            recent={effectiveLatestOrder}
            onGoTab={onGoTab}
            onTrackPackage={handleTrackPackage}
          />
          <AccountOverviewRecommended
            products={effectiveRecommended}
            onProductClick={handleProductClick}
          />
          <AccountOverviewHelp onNavigate={onNavigate} />
        </>
      )}
    </>
  );
}
