import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function OrdersNav({ user, currentTab = 'orders', onSelectTab, onLogout }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
    />
  );
}
