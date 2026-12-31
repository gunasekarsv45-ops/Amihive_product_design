import React from "react";
import { CustomerHeader } from "../Universal";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

export default function HelpHeader({
  cartCount: propCartCount,
  wishlistCount: propWishlistCount,
  onLogout,
  ...rest
}) {
  const { cartCount, wishlistCount, logout } = useHeaderFooter();

  return (
    <CustomerHeader
      activeCategory="help"
      showNavStrip={false}
      theme="variant5"
      cartCount={propCartCount !== undefined ? propCartCount : cartCount}
      wishlistCount={propWishlistCount !== undefined ? propWishlistCount : wishlistCount}
      onLogout={onLogout || logout}
      {...rest}
    />
  );
}
