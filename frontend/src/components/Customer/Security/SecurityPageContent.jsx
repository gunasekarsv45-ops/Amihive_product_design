import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import SecurityNav from './SecurityNav';
import SecurityContent from './SecurityContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function SecurityPageContent({
  user,
  toast,
  onSelectTab,
  onLogout,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return <SecurityContent user={layoutCtx.user || user} toast={layoutCtx.showToast || toast} />;
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="security" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <SecurityNav
          user={user}
          currentTab="security"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Security Main Panel */}
        <div className="ac-panel">
          <SecurityContent user={user} toast={toast} />
        </div>
      </main>
    </div>
  );
}
