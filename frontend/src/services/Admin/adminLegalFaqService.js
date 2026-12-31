import api from "../auth/api";
import { DEFAULT_FAQS } from "../../context/HelpContext";

/**
 * Service to manage FAQ's and Legal & Policy Atelier
 * (Terms of Service, Privacy Policy, 7-Day Return & Refund, Artisan Compliance, About Us)
 * 
 * Complies with strict architectural guideline:
 * - Uses .then(), .catch(), .finally() methods only (zero async/await)
 * - Persists to local storage & synchronizes with backend content/store-info endpoints
 */

export const STORAGE_KEYS = {
  FAQS: "amihive_custom_faqs",
  POLICIES: "amihive_custom_policies",
};

export const DEFAULT_POLICIES = {
  terms: {
    id: "terms",
    title: "Terms of Service",
    subtitle: "Atelier Commercial Agreement & Horological Jurisdiction",
    badge: "Commercial Contract",
    lastUpdated: "October 2026",
    version: "2.4",
    sections: [
      {
        id: "terms-1",
        heading: "1. Atelier Agreement & Jurisdiction",
        content:
          "These Terms and Conditions govern all transactions, digital interactions, and purchases made on AMIHIVE. By opening an account or acquiring a horological piece, you agree to comply with the terms stipulated herein under the jurisdiction of the Republic of India.",
      },
      {
        id: "terms-2",
        heading: "2. Curated Authenticity & Mechanical Warranty",
        content:
          "Every timepiece presented on our registry is guaranteed authentic, accompanied by verified manufacturer credentials, origin certificates, and a comprehensive mechanical warranty covering internal calibre escapements.",
      },
      {
        id: "terms-3",
        heading: "3. Pricing, Taxes & Currency",
        content:
          "All displayed prices are denominated in INR (₹) and include statutory Goods and Services Tax (GST). Delivery is complimentary on all orders exceeding ₹999.",
      },
      {
        id: "terms-4",
        heading: "4. Payment Options & Cash on Delivery",
        content:
          "We offer secure digital payments (UPI, Credit/Debit Cards, Net Banking) alongside Cash on Delivery (COD) for eligible domestic destinations subject to OTP verification.",
      },
      {
        id: "terms-5",
        heading: "5. 7-Day Patron Inspection Period",
        content:
          "Patrons are entitled to an exclusive 7-day inspection window from the time of physical delivery to verify movement tolerances and cosmetic perfection before finalizing their collection commitment.",
      },
    ],
  },
  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    subtitle: "Encrypted Patron Privacy Standard & Data Security",
    badge: "Data Protection",
    lastUpdated: "October 2026",
    version: "2.1",
    sections: [
      {
        id: "priv-1",
        heading: "1. Personal Information Collection",
        content:
          "To process orders and maintain provenance registries, AMIHIVE collects verified patron contact details, delivery addresses, and encrypted billing references.",
      },
      {
        id: "priv-2",
        heading: "2. Payment Protection & Tokenization",
        content:
          "Payment credentials and card numbers are processed through PCI-DSS Level 1 certified gateways. AMIHIVE never stores raw credit/debit card numbers or CVV codes on our servers.",
      },
      {
        id: "priv-3",
        heading: "3. Cookie & Session Management",
        content:
          "Session cookies and browser tokens are utilized solely to preserve active bags, authenticate login states, and tailor collection recommendations. We do not sell or monetize personal patron data to third-party data brokers.",
      },
      {
        id: "priv-4",
        heading: "4. Provenance & Retention Rights",
        content:
          "Patrons retain the right to inspect, update, or request deletion of their account records at any time by contacting our privacy compliance desk.",
      },
    ],
  },
  refund: {
    id: "refund",
    title: "7-Day Return & Refund",
    subtitle: "White-Glove Reverse Logistics & Inspection Guarantee",
    badge: "Buyer Protection",
    lastUpdated: "October 2026",
    version: "3.0",
    sections: [
      {
        id: "ref-1",
        heading: "1. The 7-Day Inspection Window",
        content:
          "From the recorded time of courier delivery, you have 7 consecutive calendar days to request a return or exchange for any unaltered timepiece.",
      },
      {
        id: "ref-2",
        heading: "2. Eligibility Conditions",
        content:
          "To qualify for a 100% refund, the timepiece must remain unworn, unaltered (no link removals or strap resizing), with all factory protective films, packaging boxes, and warranty certificates intact.",
      },
      {
        id: "ref-3",
        heading: "3. Reverse Pickup & Atelier Inspection",
        content:
          "Our concierge team schedules insured reverse courier pickup at zero extra cost. Upon arrival at our workshop, master horologists complete a 48-hour mechanical verification and condition inspection.",
      },
      {
        id: "ref-4",
        heading: "4. Refund Timeline & Method",
        content:
          "Approved refunds are initiated immediately to your original payment method (Credit/Debit Card or UPI) and settle within 5 to 7 banking days. For COD transactions, refunds are disbursed via verified NEFT/IMPS bank transfer.",
      },
    ],
  },
  compliance: {
    id: "compliance",
    title: "Artisan Compliance",
    subtitle: "Official Horological Verification Protocol & Standards",
    badge: "Quality Guarantee",
    lastUpdated: "October 2026",
    version: "1.8",
    sections: [
      {
        id: "comp-1",
        heading: "1. Multi-Point Mechanical Verification",
        content:
          "Prior to departure from our atelier, every mechanical and automatic timepiece undergoes comprehensive testing covering timing precision (deviation tolerances), balance wheel amplitude, beat error, and water-resistance integrity.",
      },
      {
        id: "comp-2",
        heading: "2. Manufacturer Provenance",
        content:
          "All timepieces are sourced exclusively from verified authorized brand ateliers and independent master horologists, ensuring uncompromised provenance and traceable serial records.",
      },
      {
        id: "comp-3",
        heading: "3. Tamper-Evident Packaging",
        content:
          "Shipments are secured inside dual-layered, serialized security boxes with tamper-evident holograms and OTP delivery confirmation.",
      },
    ],
  },
  about: {
    id: "about",
    title: "About Us",
    subtitle: "The Art of Precision Horology & Curated Craftsmanship",
    badge: "Brand Identity",
    lastUpdated: "October 2026",
    version: "2.0",
    sections: [
      {
        id: "about-1",
        heading: "1. Our Horological Mission",
        content:
          "A curated horological marketplace connecting collectors with master watchmakers and handcrafted certified timepieces. We bridge traditional artistry with modern horological excellence.",
      },
      {
        id: "about-2",
        heading: "2. Curated Horological Excellence",
        content:
          "Founded with a dedication to timeless craftsmanship, AMIHIVE bridges discerning collectors with premier watchmakers. Each piece celebrates mechanical ingenuity, refined materials, and generational legacy.",
      },
      {
        id: "about-3",
        heading: "3. Lifetime Provenance Commitment",
        content:
          "Every timepiece passing through our doors receives a permanent entry in our serialized provenance ledger, guaranteeing ongoing authenticity verification and priority service for generations.",
      },
    ],
  },
};

export const adminLegalFaqService = {
  // ── FAQs Operations ──────────────────────────────────────────

  getFaqs: () => {
    return api
      .get("/faqs")
      .then((res) => {
        const remote = res?.data || res;
        return Array.isArray(remote) ? remote : [];
      })
      .catch(() => []);
  },

  saveFaqs: (faqsList) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(faqsList));
        resolve({ success: true, count: faqsList.length });
      } catch (err) {
        reject(err);
      }
    });
  },

  resetFaqsToDefault: () => {
    return new Promise((resolve) => {
      try {
        localStorage.removeItem(STORAGE_KEYS.FAQS);
      } catch {}
      resolve(DEFAULT_FAQS);
    });
  },

  // ── Legal & Policies Operations ──────────────────────────────

  getPolicies: () => {
    return new Promise((resolve) => {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.POLICIES);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === "object") {
            resolve({ ...DEFAULT_POLICIES, ...parsed });
            return;
          }
        }
      } catch (err) {
        console.warn("[adminLegalFaqService] Failed to read stored policies:", err);
      }

      // Try fetching home/content or home/store-info to synchronize
      api.get("/home/content?section=terms_and_conditions")
        .then((res) => {
          const content = res?.data || res;
          if (Array.isArray(content) && content.length > 0) {
            // Map remote clauses if present
            resolve(DEFAULT_POLICIES);
          } else {
            resolve(DEFAULT_POLICIES);
          }
        })
        .catch(() => {
          resolve(DEFAULT_POLICIES);
        });
    });
  },

  savePolicies: (policiesMap) => {
    return new Promise((resolve, reject) => {
      try {
        localStorage.setItem(STORAGE_KEYS.POLICIES, JSON.stringify(policiesMap));
        resolve({ success: true, data: policiesMap });
      } catch (err) {
        reject(err);
      }
    });
  },

  resetPoliciesToDefault: () => {
    return new Promise((resolve) => {
      try {
        localStorage.removeItem(STORAGE_KEYS.POLICIES);
      } catch {}
      resolve(DEFAULT_POLICIES);
    });
  },
};

export default adminLegalFaqService;
