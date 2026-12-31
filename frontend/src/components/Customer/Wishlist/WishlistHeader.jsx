import CustomerHeader from "../Universal/CustomerHeader";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

export default function WishlistHeader({
  cartCount: propCartCount,
  wishlistCount: propWishlistCount,
  onLogout,
  ...rest
}) {
  const { cartCount, wishlistCount, logout } = useHeaderFooter();

  return (
    <CustomerHeader
      showNavStrip={false}
      theme="variant5"
      cartCount={propCartCount !== undefined ? propCartCount : cartCount}
      wishlistCount={propWishlistCount !== undefined ? propWishlistCount : wishlistCount}
      onLogout={onLogout || logout}
      {...rest}
    />
  );
}
