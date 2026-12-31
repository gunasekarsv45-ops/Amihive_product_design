import React from 'react';
import { Ico } from '../Profile/AccountShared';

export default function AddressesEmptyState() {
  return (
    <div className="ac-empty">
      <Ico name="pin" size={30} />
      <h3>No saved addresses</h3>
      <p>Add an address to check out faster.</p>
    </div>
  );
}
