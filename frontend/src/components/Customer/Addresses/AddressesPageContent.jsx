import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import AddressesNav from './AddressesNav';
import AddressesContent from './AddressesContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function AddressesPageContent({
  user,
  initialAddresses,
  toast,
  onSelectTab,
  onLogout,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return (
      <AddressesContent
        initialAddresses={initialAddresses}
        toast={layoutCtx.showToast || toast}
      />
    );
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="addresses" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <AddressesNav
          user={user}
          currentTab="addresses"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Addresses Main Panel */}
        <div className="ac-panel">
          <AddressesContent
            initialAddresses={initialAddresses}
            toast={toast}
          />
        </div>
      </main>
    </div>
  );
}
