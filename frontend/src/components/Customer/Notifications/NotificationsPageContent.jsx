import React from 'react';
import AccountBreadcrumb from '../Profile/AccountBreadcrumb';
import NotificationsNav from './NotificationsNav';
import NotificationsContent from './NotificationsContent';
import { useAccountLayout } from '../Universal/ProfileLayout';

export default function NotificationsPageContent({
  user,
  toast,
  onSelectTab,
  onLogout,
}) {
  const layoutCtx = useAccountLayout();

  // When rendered inside ProfileLayout, only return the inner content
  if (layoutCtx) {
    return <NotificationsContent toast={layoutCtx.showToast || toast} />;
  }

  return (
    <div className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
      {/* Full-width breadcrumb navigation above layout */}
      <AccountBreadcrumb currentTab="notifications" onSelectTab={onSelectTab} />

      <main className="sx-wrap ac-layout pt-1 sm:pt-2">
        {/* Left Sidebar / Nav */}
        <NotificationsNav
          user={user}
          currentTab="notifications"
          onSelectTab={onSelectTab}
          onLogout={onLogout}
        />

        {/* Notifications Main Panel */}
        <div className="ac-panel">
          <NotificationsContent toast={toast} />
        </div>
      </main>
    </div>
  );
}
