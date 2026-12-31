import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerHeader, MasterFooter } from '../../../components/Customer/Universal';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';

export default function NotFound404() {
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useHeaderFooter();
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171B1B] font-sans">
      {/* Master Customer Header */}
      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
        activeCategory=""
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateHome={() => navigate('/home')}
        onNavigateToCatalogue={() => navigate('/products')}
        onNavigateToCart={() => navigate('/cart')}
        onNavigateToWishlist={() => navigate('/profile?tab=wishlist')}
        onNavigateToProfile={() => navigate('/profile')}
        onNavigateToHelp={() => navigate('/help')}
      />

      {/* Main 404 Content Area */}
      <main className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg mx-auto flex flex-col items-center text-center gap-4 py-8 sm:py-12">
          {/* Big Error Number */}
          <span className="font-extrabold text-[72px] sm:text-[110px] lg:text-[130px] leading-none tracking-tight text-[#123B3A] select-none">
            404
          </span>

          {/* Missing Parcel / Box Icon */}
          <span className="w-16 h-16 rounded-full bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center shadow-xs -mt-2">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
              <path d="M3 7l9 4 9-4" />
              <path d="M12 11v10" />
            </svg>
          </span>

          {/* Headline */}
          <h1 className="font-bold text-2xl sm:text-3xl text-[#171B1B] tracking-tight mt-1">
            This page has wandered off
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-[15px] text-[#707776] max-w-md mx-auto leading-relaxed">
            The page you're looking for doesn't exist, may have moved, or the link might be broken. Let's get you
            back on track.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-3 w-full">
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="px-6 py-3 rounded-xl bg-[#C7A66A] hover:bg-[#B28E52] text-[#123B3A] font-bold text-sm tracking-wide shadow-sm transition-all duration-200 cursor-pointer"
            >
              Back to home
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="px-6 py-3 rounded-xl bg-transparent hover:bg-[#123B3A]/5 text-[#123B3A] border border-[#123B3A]/30 font-semibold text-sm tracking-wide transition-all duration-200 cursor-pointer"
            >
              Browse categories
            </button>
          </div>

          {/* Quick Helpful Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-4 text-[13.5px]">
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="text-[#B28E52] hover:text-[#123B3A] hover:underline font-semibold transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate('/help')}
              className="text-[#B28E52] hover:text-[#123B3A] hover:underline font-semibold transition-colors cursor-pointer"
            >
              Help &amp; FAQ
            </button>
          </div>
        </div>
      </main>

      {/* Atelier Footer */}
      <MasterFooter onNavigateToCatalogue={() => navigate('/products')} />
    </div>
  );
}
