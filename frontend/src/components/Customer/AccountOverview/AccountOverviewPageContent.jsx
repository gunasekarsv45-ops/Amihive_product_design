import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import AccountOverviewNav from './AccountOverviewNav';
import AccountOverviewContent from './AccountOverviewContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function AccountOverviewPageContent({
  user,
  wishCount = 0,
  orderCount = 0,
  couponCount = 0,
  points = 0,
  latestOrder = null,
  recommendedProducts = [],
  onSelectTab,
  onLogout,
  onTrackPackage,
  onProductClick,
  onNavigate,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content —
  // the sidebar, breadcrumb and wrapper are already provided by the layout.
  if (layoutCtx) {
    return (
      <AccountOverviewContent
        user={layoutCtx.user}
        wishCount={wishCount}
        orderCount={orderCount}
        couponCount={couponCount}
        points={layoutCtx.user.points || points}
        latestOrder={latestOrder}
        recommendedProducts={recommendedProducts}
        onGoTab={layoutCtx.handleTabChange}
        onTrackPackage={onTrackPackage}
        onProductClick={onProductClick}
        onNavigate={layoutCtx.navigate}
      />
    );
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="overview" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <AccountOverviewNav
          user={user}
          currentTab="overview"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Account Overview Main Panel */}
        <div className="ac-panel">
          <AccountOverviewContent
            user={user}
            wishCount={wishCount}
            orderCount={orderCount}
            couponCount={couponCount}
            points={points}
            latestOrder={latestOrder}
            recommendedProducts={recommendedProducts}
            onGoTab={onSelectTab}
            onTrackPackage={onTrackPackage}
            onProductClick={onProductClick}
            onNavigate={onNavigate}
          />
        </div>
      </main>
    </div>
  );
}
