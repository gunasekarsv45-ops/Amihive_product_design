import React from 'react';

export default function AccountOverviewWelcome({
  user,
  wishCount = 0,
  orderCount = 0,
  couponCount = 0,
  points = 0,
}) {
  const displayName = user?.first
    ? `${user.first}${user.last ? ` ${user.last}` : ''}`
    : user?.name || (user?.email ? user.email.split('@')[0] : 'Member');

  const memberSince = user?.memberSince || user?.since || null;
  const effectivePoints =
    typeof points === 'number'
      ? points
      : user?.points !== undefined
      ? Number(user.points) || 0
      : user?.rewardPoints !== undefined
      ? Number(user.rewardPoints) || 0
      : 0;

  return (
    <div className="ac-welcome">
      <div>
        {memberSince && (
          <span className="ac-welcome__tag font-label-caps">
            Amihive member since {memberSince}
          </span>
        )}
        <h1 className="font-headline-lg">Hello, {displayName}</h1>
        <p className="font-body-md">
          Manage your orders, addresses, payments and preferences from one place.
        </p>
      </div>

      <div className="ac-stats">
        <div>
          <strong className="font-numeric-stat">{orderCount}</strong>
          <span className="font-label-caps">Orders</span>
        </div>
        <div>
          <strong className="font-numeric-stat">{wishCount}</strong>
          <span className="font-label-caps">Wishlist</span>
        </div>
        <div>
          <strong className="font-numeric-stat">{couponCount}</strong>
          <span className="font-label-caps">Coupons</span>
        </div>
        <div>
          <strong className="font-numeric-stat">{effectivePoints}</strong>
          <span className="font-label-caps">Points</span>
        </div>
      </div>
    </div>
  );
}
