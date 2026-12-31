import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import TermsModal from "./TermsModal";
import { subscribeNewsletter } from "../../../services/Customer/productListService";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import { useCustomerLayout } from "./CustomerLayout";

const MAX_FOOTER_CATEGORIES = 6;

export default function MasterFooter({
  className = "",
  theme = "variant5",
  onNavigateToCatalogue,
}) {
  const isInsideLayout = useCustomerLayout();
  if (isInsideLayout) {
    return null;
  }
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [policyTab, setPolicyTab] = useState("terms");

  const openPolicy = (tab) => {
    setPolicyTab(tab);
    setShowTermsModal(true);
  };

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState({ status: "idle", message: "" });

  // ── Context ─────────────────────────────────────────────
  const { storeInfo, categories: ctxCategories } = useHeaderFooter();
  const categories = ctxCategories.slice(0, MAX_FOOTER_CATEGORIES);

  let routerNavigate;
  try {
    routerNavigate = useNavigate();
  } catch (e) {
    routerNavigate = null;
  }

  const goTo = (path) => {
    if (routerNavigate) routerNavigate(path);
    else window.location.href = path;
  };

  const goToCategory = (name) => {
    const path = name ? `/products?category=${encodeURIComponent(name)}` : "/products";
    if (onNavigateToCatalogue) onNavigateToCatalogue(path);
    else goTo(path);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || newsletterState.status === "loading") return;

    setNewsletterState({ status: "loading", message: "" });
    subscribeNewsletter(email)
      .then((res) => {
        setNewsletterState({
          status: "success",
          message: res?.alreadySubscribed
            ? "You are already subscribed."
            : "Thanks! You are subscribed.",
        });
        setNewsletterEmail("");
        setTimeout(() => setNewsletterState({ status: "idle", message: "" }), 5000);
      })
      .catch((err) => {
        setNewsletterState({
          status: "error",
          message: err?.message || "Could not subscribe. Please try again.",
        });
      })
      .finally(() => {});
  };

  const isPetrol = theme === "variant5" || theme === "petrol";
  const storeName = storeInfo?.storeName || "AMIHIVE";
  const linkClass = "hover:text-white transition-colors cursor-pointer text-[#C4D1CC] text-[13px] leading-relaxed";
  const headingClass = "text-[11px] uppercase font-bold tracking-widest text-[#C7A66A] mb-4";

  return (
    <>
      <footer
        className={`relative w-full bg-[#123B3A] text-[#DDE9E4] mt-12 sm:mt-16 overflow-hidden select-none ${className}`}
      >
        {/* Background Script Watermark: "Amihive" */}
        <div
          aria-hidden="true"
          className="absolute left-10 -bottom-8 pointer-events-none select-none z-0 text-white/[0.04] italic font-normal text-[150px] sm:text-[210px] md:text-[260px] tracking-tight whitespace-nowrap leading-none font-['Playfair_Display',Georgia,'Times_New_Roman',cursive,serif]"
        >
          Amihive
        </div>

        <div className="relative z-10 w-full px-6 sm:px-10 md:px-12 lg:px-16 pt-12 pb-8">
          {/* Main 6-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-6 pb-12">
            
            {/* Col 1: Brand & Bio */}
            <div className="flex flex-col pr-2">
              <Link to="/home" className="inline-flex items-center gap-2 mb-3 group cursor-pointer">
                <span className="w-2 h-2 rounded-full bg-[#C7A66A]" />
                <span className="font-serif font-black text-xl tracking-wider uppercase text-white">
                  AMIHIVE
                </span>
              </Link>
              <p className="text-[12.5px] leading-relaxed text-[#C4D1CC] mb-4">
                An artisanal emporium curated with horological precision. Celebrating heritage craft, master leatherwork, and bespoke creations from verified studios across India.
              </p>
              <div className="text-[12px] font-bold text-[#C7A66A] tracking-wide">
                100% Provenance Guaranteed
              </div>
            </div>

            {/* Col 2: Shop Curations */}
            <div>
              <h3 className={headingClass}>SHOP CURATIONS</h3>
              <ul className="space-y-2.5">
                <li onClick={() => goToCategory("Mechanical Timepieces")} className={linkClass}>
                  Mechanical Timepieces
                </li>
                <li onClick={() => goToCategory("Handmade Ceramics")} className={linkClass}>
                  Handmade Ceramics
                </li>
                <li onClick={() => goToCategory("Full-Grain Leather goods")} className={linkClass}>
                  Full-Grain Leather goods
                </li>
                <li onClick={() => goToCategory("Architectural Objects")} className={linkClass}>
                  Architectural Objects
                </li>
                <li onClick={() => goToCategory("Limited Production Runs")} className={linkClass}>
                  Limited Production Runs
                </li>
                <li onClick={() => goToCategory("Heirloom Keepsakes")} className={linkClass}>
                  Heirloom Keepsakes
                </li>
              </ul>
            </div>

            {/* Col 3: Discover Atelier */}
            <div>
              <h3 className={headingClass}>DISCOVER ATELIER</h3>
              <ul className="space-y-2.5">
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Artisan Profiles
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Master Workshop Coordinates
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Craftsmanship Stories
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Materials &amp; Provenance
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Commission Bespoke
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Sustainability Report
                </li>
              </ul>
            </div>

            {/* Col 4: Customer Care */}
            <div>
              <h3 className={headingClass}>CUSTOMER CARE</h3>
              <ul className="space-y-2.5">
                <li onClick={() => goTo("/orders")} className={linkClass}>
                  Order Tracking
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Shipping &amp; Logistics
                </li>
                <li onClick={() => openPolicy("refund")} className={linkClass}>
                  7-Day Return Policy
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Warranty &amp; Service Centers
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Concierge Support
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Authenticity Certificate FAQ
                </li>
              </ul>
            </div>

            {/* Col 5: Quick Links */}
            <div>
              <h3 className={headingClass}>QUICK LINKS</h3>
              <ul className="space-y-2.5">
                <li onClick={() => goTo("/home")} className={linkClass}>
                  Home
                </li>
                <li onClick={() => goTo("/login")} className={linkClass}>
                  Login / Sign up
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Help &amp; FAQ
                </li>
                <li onClick={() => goTo("/help")} className={linkClass}>
                  Contact Us
                </li>
                <li onClick={() => openPolicy("about")} className={linkClass}>
                  About Us
                </li>
                <li onClick={() => openPolicy("refund")} className={linkClass}>
                  Return &amp; Refund Policy
                </li>
                <li onClick={() => goTo("/products")} className={linkClass}>
                  Offers &amp; Deals
                </li>
                <li onClick={() => goTo("/reviews")} className={linkClass}>
                  Reviews &amp; Ratings
                </li>
              </ul>
            </div>

            {/* Col 6: Integrity & Gazette (Newsletter & Currency) */}
            <div className="flex flex-col">
              <h3 className={headingClass}>INTEGRITY &amp; GAZETTE</h3>
              <p className="text-[12.5px] leading-relaxed text-[#C4D1CC] mb-3">
                Receive private invitations to private ateliers and rare limited allocations.
              </p>

              <form onSubmit={handleNewsletterSubmit} className="space-y-2.5 mb-4">
                <input
                  type="email"
                  required
                  placeholder="Enter your atelier email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-[#184645] border border-white/15 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-[#7e9a96] focus:outline-none focus:border-[#C7A66A] transition-colors"
                />
                <button
                  type="submit"
                  disabled={newsletterState.status === "loading"}
                  className="w-full py-2.5 bg-[#C7A66A] hover:bg-[#b89557] active:scale-[0.99] text-[#123B3A] font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-sm flex items-center justify-center cursor-pointer font-sans"
                >
                  {newsletterState.status === "loading" ? "Subscribing..." : "SUBSCRIBE"}
                </button>
                {newsletterState.message && (
                  <p
                    className={`text-[11px] font-medium ${
                      newsletterState.status === "error" ? "text-red-300" : "text-[#C7A66A]"
                    }`}
                  >
                    {newsletterState.status === "success" && "✓ "}
                    {newsletterState.message}
                  </p>
                )}
              </form>

              {/* Currency Pill */}
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#184645] border border-white/10 text-[11px] text-[#C4D1CC] font-medium w-fit">
                <span>Currency: <strong className="text-white font-bold">₹ INR (₹)</strong></span>
              </div>
            </div>

          </div>

          {/* Bottom Bar: Copyright & Compliance */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11.5px] text-[#C4D1CC] gap-3">
            <div>
              &copy; 2026 AMIHIVE Luxury Craft Pvt Ltd. All rights reserved.
            </div>
            <div className="flex flex-wrap items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={() => openPolicy("terms")}
                className="hover:text-white cursor-pointer transition-colors bg-transparent border-0 p-0 text-inherit text-[11.5px]"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => openPolicy("privacy")}
                className="hover:text-white cursor-pointer transition-colors bg-transparent border-0 p-0 text-inherit text-[11.5px]"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => openPolicy("compliance")}
                className="hover:text-white cursor-pointer transition-colors bg-transparent border-0 p-0 text-inherit text-[11.5px]"
              >
                Artisan Standard Compliance
              </button>
            </div>
          </div>
        </div>
      </footer>

      <TermsModal
        isOpen={showTermsModal}
        initialTab={policyTab}
        onClose={() => setShowTermsModal(false)}
        onAccept={() => setShowTermsModal(false)}
        onDecline={() => setShowTermsModal(false)}
      />
    </>
  );
}