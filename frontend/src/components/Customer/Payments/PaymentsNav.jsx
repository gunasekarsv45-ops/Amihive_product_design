import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function PaymentsNav({ user, currentTab = 'payments', onSelectTab, onLogout }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
    />
  );
}
