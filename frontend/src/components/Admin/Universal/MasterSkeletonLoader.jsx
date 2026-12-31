import React, { useState, useEffect } from 'react';
import {
  AdminSkeletonShimmer,
  AdminSidebarSkeleton,
  AdminTopbarSkeleton,
} from '../skeletons/AdminLayoutSkeleton';
import DashboardSkeleton from '../skeletons/DashboardSkeleton';
import OrdersAdminSkeleton from '../skeletons/OrdersAdminSkeleton';
import ReturnsAdminSkeleton from '../skeletons/ReturnsAdminSkeleton';
import InventoryAdminSkeleton from '../skeletons/InventoryAdminSkeleton';
import ProductsAdminSkeleton from '../skeletons/ProductsAdminSkeleton';
import CustomersAdminSkeleton from '../skeletons/CustomersAdminSkeleton';
import SegmentsAdminSkeleton from '../skeletons/SegmentsAdminSkeleton';
import BannersAdminSkeleton from '../skeletons/BannersAdminSkeleton';
import CouponsAdminSkeleton from '../skeletons/CouponsAdminSkeleton';
import ReviewsAdminSkeleton from '../skeletons/ReviewsAdminSkeleton';
import AdminUsersSkeleton from '../skeletons/AdminUsersSkeleton';
import RolesPermissionsSkeleton from '../skeletons/RolesPermissionsSkeleton';
import PaymentsAdminSkeleton from '../skeletons/PaymentsAdminSkeleton';
import AnalyticsAdminSkeleton from '../skeletons/AnalyticsAdminSkeleton';
import SettingsAdminSkeleton from '../skeletons/SettingsAdminSkeleton';
import IntegrationsAdminSkeleton from '../skeletons/IntegrationsAdminSkeleton';
import CategoriesAdminSkeleton from '../skeletons/CategoriesAdminSkeleton';

// Re-export individual skeletons for modular imports & backward compatibility
export {
  AdminSkeletonShimmer,
  AdminSidebarSkeleton,
  AdminTopbarSkeleton,
  DashboardSkeleton,
  OrdersAdminSkeleton,
  OrdersAdminSkeleton as TableSkeleton,
  ReturnsAdminSkeleton,
  InventoryAdminSkeleton,
  ProductsAdminSkeleton,
  CategoriesAdminSkeleton,
  CustomersAdminSkeleton,
  SegmentsAdminSkeleton,
  BannersAdminSkeleton,
  CouponsAdminSkeleton,
  ReviewsAdminSkeleton,
  AdminUsersSkeleton,
  RolesPermissionsSkeleton,
  PaymentsAdminSkeleton,
  AnalyticsAdminSkeleton,
  SettingsAdminSkeleton,
  IntegrationsAdminSkeleton,
  ProductsAdminSkeleton as ProductsSkeleton,
  OrdersAdminSkeleton as DetailsSkeleton,
  OrdersAdminSkeleton as ProfileSkeleton,
  OrdersAdminSkeleton as CartSkeleton,
  OrdersAdminSkeleton as AuthSkeleton,
};

export const Loader = MasterSkeletonLoader;

/**
 * MasterSkeletonLoader Component for Admin Applications
 * Renders dedicated, page-specific skeleton loaders with exact UI/UX and color palettes.
 */
export default function MasterSkeletonLoader({
  children,
  loading = true,
  duration = 750,
  template = 'default',
  className = '',
}) {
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
      case 'dashboard':
      case 'admin-dashboard':
        return <DashboardSkeleton />;
      case 'orders':
      case 'admin-orders':
        return <OrdersAdminSkeleton />;
      case 'returns':
      case 'admin-returns':
        return <ReturnsAdminSkeleton />;
      case 'inventory':
      case 'admin-inventory':
        return <InventoryAdminSkeleton />;
      case 'products':
      case 'admin-products':
      case 'brands':
      case 'admin-brands':
      case 'variants':
      case 'admin-variants':
        return <ProductsAdminSkeleton />;
      case 'categories':
      case 'admin-categories':
        return <CategoriesAdminSkeleton />;
      case 'customers':
      case 'admin-customers':
        return <CustomersAdminSkeleton />;
      case 'segments':
      case 'admin-segments':
        return <SegmentsAdminSkeleton />;
      case 'banners':
      case 'admin-banners':
        return <BannersAdminSkeleton />;
      case 'coupons':
      case 'admin-coupons':
        return <CouponsAdminSkeleton />;
      case 'reviews':
      case 'admin-reviews':
        return <ReviewsAdminSkeleton />;
      case 'admin-users':
      case 'users':
        return <AdminUsersSkeleton />;
      case 'roles':
      case 'admin-roles':
      case 'roles-permissions':
        return <RolesPermissionsSkeleton />;
      case 'payments':
      case 'admin-payments':
        return <PaymentsAdminSkeleton />;
      case 'analytics':
      case 'admin-analytics':
        return <AnalyticsAdminSkeleton />;
      case 'settings':
      case 'admin-settings':
      case 'customer-queries':
      case 'admin-customer-queries':
      case 'legal-faqs':
      case 'admin-legal-faqs':
        return <SettingsAdminSkeleton />;
      case 'integrations':
      case 'admin-integrations':
        return <IntegrationsAdminSkeleton />;
      case 'table':
        return <OrdersAdminSkeleton />;
      default:
        return <DashboardSkeleton />;
    }
  };

  if (!children) {
    return renderSkeleton();
  }

  if (!isTransitioning) {
    return <>{children}</>;
  }

  return (
    <div className={`relative w-full min-h-screen ${className}`}>
      {/* Real admin content revealed progressively */}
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
