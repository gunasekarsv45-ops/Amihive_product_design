import React from 'react';
import { Ico } from '../Profile/AccountShared';

const DEFAULT_TILES = [
  { tab: 'orders', icon: 'box', title: 'Your orders', text: 'Track, return or buy things again' },
  { tab: 'security', icon: 'lock', title: 'Login and security', text: 'Password and two-step verification' },
  { tab: 'addresses', icon: 'pin', title: 'Your addresses', text: 'Edit delivery addresses' },
  { tab: 'payments', icon: 'card', title: 'Payments and wallet', text: 'Cards, UPI and gift card balance' },
  { tab: 'wishlist', icon: 'heart', title: 'Your wishlist', text: 'Saved pieces and price drops' },
  { tab: 'coupons', icon: 'tag', title: 'Coupons and rewards', text: 'Offers and Amihive points' },
];

export default function AccountOverviewTiles({ tiles = DEFAULT_TILES, onGoTab }) {
  return (
    <div className="ac-tiles">
      {tiles.map((t) => (
        <button
          type="button"
          className="ac-tile"
          key={t.tab}
          onClick={() => onGoTab && onGoTab(t.tab)}
        >
          <span className="ac-tile__icon">
            <Ico name={t.icon} size={22} />
          </span>

          <span className="ac-tile__copy">
            <strong>{t.title}</strong>
            <em>{t.text}</em>
          </span>

          <Ico name="right" size={18} />
        </button>
      ))}
    </div>
  );
}
