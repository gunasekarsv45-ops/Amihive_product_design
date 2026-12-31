import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import PaymentsNav from './PaymentsNav';
import PaymentsContent from './PaymentsContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function PaymentsPageContent({
  user,
  initialCards,
  initialUpis,
  toast,
  onSelectTab,
  onLogout,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return (
      <PaymentsContent
        initialCards={initialCards}
        initialUpis={initialUpis}
        toast={layoutCtx.showToast || toast}
      />
    );
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="payments" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <PaymentsNav
          user={user}
          currentTab="payments"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Payments Main Panel */}
        <div className="ac-panel">
          <PaymentsContent
            initialCards={initialCards}
            initialUpis={initialUpis}
            toast={toast}
          />
        </div>
      </main>
    </div>
  );
}
