import React from 'react';
import CustomerHeader from '../Universal/CustomerHeader';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';

export default function AccountOverviewHeader({
  cartCount: propCartCount,
  wishlistCount: propWishlistCount,
  onLogout,
  ...rest
}) {
  const { cartCount, wishlistCount, logout } = useHeaderFooter();

  return (
    <CustomerHeader
      activeCategory="profile"
      showNavStrip={false}
      showCategories={false}
      theme="variant5"
      cartCount={propCartCount !== undefined ? propCartCount : cartCount}
      wishlistCount={propWishlistCount !== undefined ? propWishlistCount : wishlistCount}
      onLogout={onLogout || logout}
      {...rest}
    />
  );
}
