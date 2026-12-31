import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function SecurityNav({ user, currentTab = 'security', onSelectTab, onLogout }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
    />
  );
}
