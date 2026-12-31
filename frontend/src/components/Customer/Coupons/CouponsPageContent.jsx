import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import CouponsNav from './CouponsNav';
import CouponsContent from './CouponsContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function CouponsPageContent({
  user,
  coupons,
  isLoading = false,
  toast,
  onSelectTab,
  onLogout,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return (
      <CouponsContent
        coupons={coupons}
        points={layoutCtx.user?.points || user?.points || 0}
        isLoading={isLoading}
        toast={layoutCtx.showToast || toast}
      />
    );
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="coupons" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <CouponsNav
          user={user}
          currentTab="coupons"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Coupons Main Panel */}
        <div className="ac-panel">
          <CouponsContent
            coupons={coupons}
            points={user?.points || 0}
            isLoading={isLoading}
            toast={toast}
          />
        </div>
      </main>
    </div>
  );
}
