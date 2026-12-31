import React, { useState, useEffect } from "react";
import api, { BASE_URL } from "../../../services/auth/api";
import {
  termsService,
  TERMS_ENDPOINT,
  STORE_INFO_ENDPOINT,
  LEGAL_TERMS_ENDPOINT,
} from "../../../services/Customer/termsService";

/**
 * Terms and Conditions & Legal Policies Axios API Endpoints:
 *
 * 1. Store Legal & Contact Metadata:
 *    - Method:   GET /home/store-info
 *    - Service:  termsService.getStoreInfo()
 *
 * 2. Editorial Content Blocks:
 *    - Method:   GET /home/content?section={section}
 *    - Service:  termsService.getContent(section)
 */
export { TERMS_ENDPOINT, STORE_INFO_ENDPOINT, LEGAL_TERMS_ENDPOINT };

export default function TermsModal({
  isOpen,
  initialTab = "terms",
  onClose,
  onAccept,
  onDecline,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || "terms");
  const [storeInfo, setStoreInfo] = useState(null);
  const [editorialSections, setEditorialSections] = useState([]);
  const [customPolicies, setCustomPolicies] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Synchronize active tab whenever initialTab changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Integrated API Lifecycle using .then(), .catch(), .finally() methods only
  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    setError("");
    try {
      const stored = localStorage.getItem("amihive_custom_policies");
      if (stored) {
        setCustomPolicies(JSON.parse(stored));
      }
    } catch {}

    // Fetch official store legal entity metadata and policy parameters
    termsService
      .getStoreInfo()
      .then((info) => {
        setStoreInfo(info || null);
      })
      .catch((err) => {
        setError(err?.message || "Failed to load store policy information.");
      })
      .finally(() => {
        setIsLoading(false);
      });

    // Attempt to load dynamic editorial database clauses if configured in home_content
    termsService
      .getContent("terms_and_conditions")
      .then((items) => {
        if (Array.isArray(items) && items.length > 0) {
          setEditorialSections(items);
        } else {
          setEditorialSections([]);
        }
      })
      .catch(() => {
        // Fallback gracefully to default legal clauses without crashing
        setEditorialSections([]);
      });
  }, [isOpen]);

  if (!isOpen) return null;

  // Dynamic parameters extracted from GET /home/store-info
  const storeName = storeInfo?.storeName || "Amihive Watches";
  const supportEmail = storeInfo?.supportEmail || "concierge@amihive.com";
  const phoneNumber = storeInfo?.phoneNumber || "+91 (0) 80 4920 1888";
  const currency = storeInfo?.currency || "INR";
  const freeShippingThreshold = storeInfo?.freeShippingThreshold != null ? storeInfo.freeShippingThreshold : 5000;
  const isCodAvailable = storeInfo?.codEnabled !== false;
  const storeDescription = storeInfo?.storeDescription || "A curated horological marketplace connecting collectors with master watchmakers and handcrafted certified timepieces.";

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[9999] bg-[#123b3a]/45 backdrop-blur-[6px] flex items-center justify-center p-3 sm:p-4 animate-[modal-fade-in_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        className="modal w-full max-w-[620px] animate-[modal-slide-up_0.25s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <article className="modal-container max-h-[85vh] sm:max-h-[600px] w-full mx-auto bg-white rounded-[22px] overflow-hidden flex flex-col shadow-[0_24px_50px_rgba(18,59,58,0.22)] border border-[#123b3a]/[0.1]">
          {/* MODAL HEADER */}
          <header className="modal-container-header pt-4 px-6 pb-3 border-b border-[#E2EBE8] flex flex-col gap-3 bg-[#FBFBFA] shrink-0">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 font-extrabold text-[1.05rem] text-[#123B3A] tracking-[-0.01em]">
                <HorologyShieldIcon />
                <span>Legal &amp; Policy Atelier</span>
              </span>
              <button
                className="p-1.5 border-0 bg-transparent rounded-lg text-[#707776] hover:bg-[#E2EBE8] hover:text-[#123B3A] cursor-pointer transition-colors"
                onClick={onClose}
                type="button"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z" />
                </svg>
              </button>
            </div>

            {/* POLICY TAB SELECTOR PILLS */}
            <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[12px] font-bold">
              <TabPill
                active={activeTab === "terms"}
                label="Terms of Service"
                onClick={() => setActiveTab("terms")}
              />
              <TabPill
                active={activeTab === "privacy"}
                label="Privacy Policy"
                onClick={() => setActiveTab("privacy")}
              />
              <TabPill
                active={activeTab === "refund"}
                label="7-Day Return & Refund"
                onClick={() => setActiveTab("refund")}
              />
              <TabPill
                active={activeTab === "compliance"}
                label="Artisan Compliance"
                onClick={() => setActiveTab("compliance")}
              />
              <TabPill
                active={activeTab === "about"}
                label="About Us"
                onClick={() => setActiveTab("about")}
              />
            </nav>
          </header>

          {/* MODAL CONTENT SECTION */}
          <section className="modal-container-body pt-5 px-6 pb-6 overflow-y-auto text-[#424753] text-[0.875rem] leading-[1.68] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-[#f7f6f2] [&::-webkit-scrollbar-thumb]:bg-[#c7a66a] [&::-webkit-scrollbar-thumb]:rounded-[4px] [&_h4]:font-bold [&_h4]:text-[#123b3a] [&_h4]:text-[0.95rem] [&_h4]:mt-4 [&_h4]:mb-1.5 [&_p]:mt-0 [&_p]:mb-2.5">
            {isLoading ? (
              <div className="space-y-4 py-4 animate-pulse">
                <div className="h-5 bg-[#123B3A]/15 rounded w-1/3" />
                <div className="space-y-2 pt-1">
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-full" />
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-5/6" />
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-4/6" />
                </div>
                <div className="h-5 bg-[#123B3A]/15 rounded w-1/4 pt-3" />
                <div className="space-y-2 pt-1">
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-full" />
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-11/12" />
                  <div className="h-3.5 bg-[#123B3A]/10 rounded w-3/4" />
                </div>
              </div>
            ) : error ? (
              <div className="py-8 text-center">
                <div className="text-[12.5px] text-red-700 bg-red-50 border border-red-200 py-3 px-4 rounded-xl">
                  {error}
                </div>
              </div>
            ) : (
              <>
                {customPolicies && customPolicies[activeTab] && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">
                        {customPolicies[activeTab].title}
                      </h3>
                      <p className="text-[12px] text-[#707776]">
                        Last updated: {customPolicies[activeTab].lastUpdated} · {storeName}
                      </p>
                    </div>
                    {customPolicies[activeTab].sections && customPolicies[activeTab].sections.map((sec, idx) => (
                      <React.Fragment key={sec.id || idx}>
                        <h4>{sec.heading}</h4>
                        <p>{sec.content}</p>
                      </React.Fragment>
                    ))}
                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} />
                  </div>
                )}
                {!customPolicies?.[activeTab] && activeTab === "terms" && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">Terms and Conditions</h3>
                      <p className="text-[12px] text-[#707776]">Last updated: October 2026 · Governing Entity: {storeName}</p>
                    </div>

                    <h4>1. Atelier Agreement &amp; Jurisdiction</h4>
                    <p>
                      These Terms and Conditions govern all transactions, digital interactions, and purchases made on <strong>{storeName}</strong>. By opening an account or acquiring an horological piece, you agree to comply with the terms stipulated herein under the jurisdiction of the Republic of India.
                    </p>

                    <h4>2. Curated Authenticity &amp; Mechanical Warranty</h4>
                    <p>
                      Every timepiece presented on our registry is guaranteed authentic, accompanied by verified manufacturer credentials, origin certificates, and a comprehensive mechanical warranty covering internal calibre escapements.
                    </p>

                    <h4>3. Pricing, Taxes &amp; Currency</h4>
                    <p>
                      All displayed prices are denominated in <strong>{currency}</strong> and include statutory Goods and Services Tax (GST). Delivery is complimentary on all orders exceeding <strong>₹{freeShippingThreshold.toLocaleString()}</strong>.
                    </p>

                    <h4>4. Payment Options &amp; Cash on Delivery</h4>
                    <p>
                      {isCodAvailable
                        ? `We offer secure digital payments (UPI, Credit/Debit Cards, Net Banking) alongside Cash on Delivery (COD) for eligible domestic destinations subject to OTP verification.`
                        : `We offer secure digital checkout via UPI, Cards, and Net Banking. Cash on Delivery is currently unavailable.`}
                    </p>

                    <h4>5. 7-Day Patron Inspection Period</h4>
                    <p>
                      Patrons are entitled to an exclusive 7-day inspection window from the time of physical delivery to verify movement tolerances and cosmetic perfection before finalizing their collection commitment.
                    </p>

                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} />
                  </div>
                )}

                {/* 2. PRIVACY POLICY */}
                {!customPolicies?.[activeTab] && activeTab === "privacy" && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">Privacy &amp; Data Security</h3>
                      <p className="text-[12px] text-[#707776]">Encrypted Patron Privacy Standard · {storeName}</p>
                    </div>

                    <h4>1. Personal Information Collection</h4>
                    <p>
                      To process orders and maintain provenance registries, <strong>{storeName}</strong> collects verified patron contact details, delivery addresses, and encrypted billing references.
                    </p>

                    <h4>2. Payment Protection &amp; Tokenization</h4>
                    <p>
                      Payment credentials and card numbers are processed through PCI-DSS Level 1 certified gateways. <strong>{storeName}</strong> never stores raw credit/debit card numbers or CVV codes on our servers.
                    </p>

                    <h4>3. Cookie &amp; Session Management</h4>
                    <p>
                      Session cookies and browser tokens are utilized solely to preserve active bags, authenticate login states, and tailor collection recommendations. We do not sell or monetize personal patron data to third-party data brokers.
                    </p>

                    <h4>4. Provenance &amp; Retention Rights</h4>
                    <p>
                      Patrons retain the right to inspect, update, or request deletion of their account records at any time by contacting our privacy compliance desk.
                    </p>

                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} label="Privacy Desk" />
                  </div>
                )}

                {/* 3. 7-DAY RETURN & REFUND POLICY */}
                {!customPolicies?.[activeTab] && activeTab === "refund" && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">7-Day Return &amp; Refund Policy</h3>
                      <p className="text-[12px] text-[#707776]">White-Glove Reverse Logistics &amp; Inspection Guarantee</p>
                    </div>

                    <h4>1. The 7-Day Inspection Window</h4>
                    <p>
                      From the recorded time of courier delivery, you have <strong>7 consecutive calendar days</strong> to request a return or exchange for any unaltered timepiece.
                    </p>

                    <h4>2. Eligibility Conditions</h4>
                    <p>
                      To qualify for a 100% refund, the timepiece must remain unworn, unaltered (no link removals or strap resizing), with all factory protective films, packaging boxes, and warranty certificates intact.
                    </p>

                    <h4>3. Reverse Pickup &amp; Atelier Inspection</h4>
                    <p>
                      Our concierge team schedules insured reverse courier pickup at zero extra cost. Upon arrival at our workshop, master horologists complete a 48-hour mechanical verification and condition inspection.
                    </p>

                    <h4>4. Refund Timeline &amp; Method</h4>
                    <p>
                      Approved refunds are initiated immediately to your original payment method (Credit/Debit Card or UPI) and settle within <strong>5 to 7 banking days</strong>. For COD transactions, refunds are disbursed via verified NEFT/IMPS bank transfer.
                    </p>

                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} label="Returns Concierge" />
                  </div>
                )}

                {/* 4. ARTISAN STANDARD COMPLIANCE */}
                {!customPolicies?.[activeTab] && activeTab === "compliance" && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">Artisan Standard Compliance</h3>
                      <p className="text-[12px] text-[#707776]">Official Horological Verification Protocol</p>
                    </div>

                    <h4>1. Multi-Point Mechanical Verification</h4>
                    <p>
                      Prior to departure from our atelier, every mechanical and automatic timepiece undergoes comprehensive testing covering timing precision (deviation tolerances), balance wheel amplitude, beat error, and water-resistance integrity.
                    </p>

                    <h4>2. Manufacturer Provenance</h4>
                    <p>
                      All timepieces are sourced exclusively from verified authorized brand ateliers and independent master horologists, ensuring uncompromised provenance and traceable serial records.
                    </p>

                    <h4>3. Tamper-Evident Packaging</h4>
                    <p>
                      Shipments are secured inside dual-layered, serialized security boxes with tamper-evident holograms and OTP delivery confirmation.
                    </p>

                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} label="Concierge Desk" />
                  </div>
                )}

                {/* 5. ABOUT US */}
                {!customPolicies?.[activeTab] && activeTab === "about" && (
                  <div>
                    <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                      <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">About {storeName}</h3>
                      <p className="text-[12px] text-[#707776]">The Art of Precision Horology</p>
                    </div>

                    <h4>Our Mission</h4>
                    <p>{storeDescription}</p>

                    <h4>Curated Horological Excellence</h4>
                    <p>
                      Founded with a dedication to timeless craftsmanship, <strong>{storeName}</strong> bridges discerning collectors with premier watchmakers. Each piece celebrates mechanical ingenuity, refined materials, and generational legacy.
                    </p>

                    <ContactLine storeName={storeName} email={supportEmail} phone={phoneNumber} label="Atelier Concierge" />
                  </div>
                )}
              </>
            )}
          </section>

          {/* MODAL FOOTER */}
          <footer className="py-3 px-6 border-t border-[#E2EBE8] bg-[#FBFBFA] flex items-center justify-between shrink-0">
            <span className="text-[11.5px] text-[#707776] hidden sm:inline">
              Secure encrypted protocol · {storeName}
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                className="py-2 px-4 rounded-xl bg-[#F7F6F2] border border-[#DDE9E4] font-bold text-[12.5px] text-[#707776] hover:bg-[#E2EBE8] hover:text-[#171B1B] cursor-pointer transition-colors"
                type="button"
                onClick={onDecline || onClose}
              >
                Close
              </button>
              <button
                className="py-2 px-5 rounded-xl bg-[#123B3A] border-0 font-bold text-[12.5px] text-white shadow-[0_4px_12px_rgba(18,59,58,0.2)] hover:bg-[#194E4D] cursor-pointer transition-colors"
                type="button"
                onClick={onAccept || onClose}
              >
                I Acknowledge
              </button>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}

function TabPill({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`py-1.5 px-3 rounded-lg cursor-pointer whitespace-nowrap transition-all border ${
        active
          ? "bg-[#123B3A] text-white border-[#123B3A] shadow-sm"
          : "bg-white text-[#5F6B69] border-[#E2EBE8] hover:bg-[#F2F7F5] hover:text-[#123B3A]"
      }`}
    >
      {label}
    </button>
  );
}

function ContactLine({ storeName, email, phone, label = "Concierge Desk" }) {
  return (
    <div className="mt-5 p-3.5 bg-[#F2F7F5] border border-[#B7D6CE] rounded-xl text-[12px] text-[#123B3A]">
      <div className="font-bold mb-1 flex items-center gap-1.5">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
        <span>Questions or Inquiries? Contact {storeName} {label}:</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#424753]">
        <span>Email: <strong className="text-[#123B3A]">{email}</strong></span>
        <span>Phone: <strong className="text-[#123B3A]">{phone}</strong></span>
      </div>
    </div>
  );
}

function HorologyShieldIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <circle cx="12" cy="11" r="3" />
    </svg>
  );
}
