import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import OrdersNav from './OrdersNav';
import OrdersContent from './OrdersContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function OrdersPageContent({
  user,
  orders,
  toast,
  onSelectTab,
  onLogout,
  onNavigate,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return (
      <OrdersContent
        orders={orders}
        toast={layoutCtx.showToast || toast}
        onNavigate={layoutCtx.navigate || onNavigate}
      />
    );
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="orders" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <OrdersNav
          user={user}
          currentTab="orders"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Orders Main Panel */}
        <div className="ac-panel">
          <OrdersContent
            orders={orders}
            toast={toast}
            onNavigate={onNavigate}
          />
        </div>
      </main>
    </div>
  );
}
