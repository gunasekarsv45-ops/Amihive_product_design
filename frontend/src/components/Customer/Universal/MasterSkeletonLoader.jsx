import React, { useState, useEffect } from 'react';
import HomeSkeleton, {
  CustomerSkeletonItem,
  CustomerHeaderSkeleton,
  CustomerFooterSkeleton,
} from '../skeletons/HomeSkeleton';
import CatalogueSkeleton from '../skeletons/CatalogueSkeleton';
import ProductDetailsSkeleton from '../skeletons/ProductDetailsSkeleton';
import CartSkeleton from '../skeletons/CartSkeleton';
import ProfileSkeleton, { ProfilePanelSkeleton } from '../skeletons/ProfileSkeleton';
import { useAccountLayout } from './ProfileLayout';
import WishlistSkeleton from '../skeletons/WishlistSkeleton';
import TrackOrderSkeleton from '../skeletons/TrackOrderSkeleton';
import HelpSkeleton from '../skeletons/HelpSkeleton';
import LoginSkeleton from '../skeletons/LoginSkeleton';
import SignupSkeleton from '../skeletons/SignupSkeleton';
import ForgotPasswordSkeleton from '../skeletons/ForgotPasswordSkeleton';

// Re-export individual skeletons for modular imports
export {
  CustomerSkeletonItem,
  CustomerSkeletonItem as CustomerSkeleton,
  CustomerHeaderSkeleton,
  CustomerFooterSkeleton,
  HomeSkeleton,
  CatalogueSkeleton,
  CatalogueSkeleton as ProductsSkeleton,
  ProductDetailsSkeleton,
  ProductDetailsSkeleton as DetailsSkeleton,
  CartSkeleton,
  WishlistSkeleton,
  ProfileSkeleton,
  TrackOrderSkeleton,
  HelpSkeleton,
  LoginSkeleton,
  SignupSkeleton,
  LoginSkeleton as AuthSkeleton,
  CatalogueSkeleton as TableSkeleton,
  HomeSkeleton as DashboardSkeleton,
};

export const Loader = MasterSkeletonLoader;

/**
 * MasterSkeletonLoader Component for Customer Applications
 * Renders dedicated, page-specific skeleton loaders with exact UI/UX and color palettes.
 */
export default function MasterSkeletonLoader({
  children,
  loading = true,
  duration = 750,
  template = 'default',
  className = '',
}) {
  const isInsideAccountLayout = Boolean(useAccountLayout());
  const [isTransitioning, setIsTransitioning] = useState(loading);

  useEffect(() => {
    if (loading) {
      setIsTransitioning(true);
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, duration || 750);
      return () => clearTimeout(timer);
    } else {
      setIsTransitioning(false);
    }
  }, [loading, duration]);

  const renderSkeleton = () => {
    switch (template?.toLowerCase()) {
      case 'home':
        return <HomeSkeleton />;
      case 'catalogue':
      case 'collection':
      case 'products':
        return <CatalogueSkeleton />;
      case 'details':
      case 'product-details':
      case 'product-overview':
      case 'product':
        return <ProductDetailsSkeleton />;
      case 'cart':
        return <CartSkeleton />;
      case 'wishlist':
        return <WishlistSkeleton />;
      case 'profile':
      case 'account':
        return isInsideAccountLayout ? <ProfilePanelSkeleton /> : <ProfileSkeleton />;
      case 'track-order':
      case 'track':
      case 'orders':
        return <TrackOrderSkeleton />;
      case 'help':
      case 'faq':
      case 'help-center':
        return <HelpSkeleton />;
      case 'login':
        return <LoginSkeleton />;
      case 'signup':
        return <SignupSkeleton />;
      case 'forgot-password':
      case 'forgotpassword':
        return <ForgotPasswordSkeleton />;
      case 'auth':
        return <LoginSkeleton />;
      default:
        return <CatalogueSkeleton />;
    }
  };

  if (!children) {
    return renderSkeleton();
  }

  if (!isTransitioning) {
    return <>{children}</>;
  }

  return (
    <div className={`relative w-full ${isInsideAccountLayout ? 'min-h-[400px]' : 'min-h-screen'} ${className}`}>
      {/* Real page content revealed progressively from top to bottom */}
      <div className="progressive-cascade-root w-full">
        {children}
      </div>

      {/* Progressive Skeleton overlay peeling away top to bottom */}
      <div
        className="progressive-skeleton-cascade absolute inset-0 z-30 pointer-events-none w-full"
        aria-hidden="true"
      >
        {renderSkeleton()}
      </div>
    </div>
  );
}
