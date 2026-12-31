import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerHeader } from '../Universal';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';

export default function ReturnOrderHeader() {
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useHeaderFooter();

  return (
    <CustomerHeader
      showNavStrip={false}
      showCategories={false}
      theme="variant5"
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      onNavigateHome={() => navigate('/home')}
      onNavigateToCatalogue={() => navigate('/products')}
      onNavigateToCart={() => navigate('/cart')}
      onNavigateToWishlist={() => navigate('/profile?tab=wishlist')}
      onNavigateToProfile={() => navigate('/profile')}
      onNavigateToHelp={() => navigate('/help')}
    />
  );
}
