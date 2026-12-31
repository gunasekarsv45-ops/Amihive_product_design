import React from "react";
import { useNavigate } from "react-router-dom";
import {
  HelpHeader,
  HelpFooter,
  HelpPageContent,
} from "../../../components/Customer/Help";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

// Re-export for backward compatibility (was previously defined here)
export { FAQS_DATA } from "../../../components/Customer/Help";

export default function HelpAndFaq() {
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useHeaderFooter();

  return (
    <div className="relative bg-[#F7F6F2] min-h-screen font-body-md text-[#171B1B] antialiased overflow-x-hidden">
      <HelpHeader
        showNavStrip={false}
        theme="variant5"
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateHome={() => navigate("/home")}
        onNavigateToCatalogue={() => navigate("/products")}
        onNavigateToCart={() => navigate("/cart")}
        onNavigateToWishlist={() => navigate("/profile?tab=wishlist")}
      />
      <HelpPageContent onNavigate={navigate} />
      <HelpFooter onNavigateToCatalogue={() => navigate("/products")} />
    </div>
  );
}
