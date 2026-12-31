import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function AccountOverviewNav({ user, currentTab = 'overview', onSelectTab, onLogout, showInlineBreadcrumb = false }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
      showInlineBreadcrumb={showInlineBreadcrumb}
    />
  );
}
