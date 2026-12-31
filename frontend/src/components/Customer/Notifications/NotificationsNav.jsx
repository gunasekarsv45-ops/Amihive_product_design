import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function NotificationsNav({ user, currentTab = 'notifications', onSelectTab, onLogout }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
    />
  );
}
