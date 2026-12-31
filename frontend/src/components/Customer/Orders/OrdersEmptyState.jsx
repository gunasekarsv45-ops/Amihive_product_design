import React from 'react';
import { Ico } from '../Profile/AccountShared';

export default function OrdersEmptyState({
  title = 'No orders in this list',
  message = 'Orders you place will appear here.',
}) {
  return (
    <div className="ac-empty">
      <Ico name="box" size={30} />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
