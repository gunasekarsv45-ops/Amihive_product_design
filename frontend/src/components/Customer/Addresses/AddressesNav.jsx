import React from 'react';
import AccountNav from '../Profile/AccountNav';

export default function AddressesNav({ user, currentTab = 'addresses', onSelectTab, onLogout }) {
  return (
    <AccountNav
      user={user}
      currentTab={currentTab}
      onSelectTab={onSelectTab}
      onLogout={onLogout}
    />
  );
}
