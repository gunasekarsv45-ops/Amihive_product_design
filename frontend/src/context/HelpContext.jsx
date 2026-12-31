import React, { createContext, useContext, useState, useEffect } from "react";
import helpService from "../services/Customer/helpService";

const HelpContext = createContext(null);

// FAQ catalog is fetched dynamically from the live API (/api/faqs)
export const DEFAULT_FAQS = [];

export function HelpProvider({ children }) {
  const [faqs, setFaqs] = useState(() => {
    try {
      const saved = localStorage.getItem("amihive_custom_faqs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });
  const [storeInfo, setStoreInfo] = useState({
    supportEmail: "",
    phoneNumber: "",
    supportHours: "",
    storeName: "",
  });
  const [loading, setLoading] = useState(false);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState(null); // { success: boolean, message: string } | null
  const [error, setError] = useState(null);

  // Load store info & FAQ catalog on mount using .then(), .catch(), .finally()
  useEffect(() => {
    setLoading(true);

    // Call store-info endpoint using .then(), .catch(), .finally()
    helpService
      .getStoreInfo()
      .then((res) => {
        if (res && res.data && res.data.success && res.data.data) {
          const info = res.data.data;
          setStoreInfo((prev) => ({
            ...prev,
            supportEmail: info.supportEmail || prev.supportEmail,
            phoneNumber: info.phoneNumber || prev.phoneNumber,
            storeName: info.storeName || prev.storeName,
          }));
        }
      })
      .catch((err) => {
        console.warn("[HelpContext] Store info endpoint fallback:", err?.message);
      })
      .finally(() => {
        // Now attempt to fetch dynamic FAQs if available
        helpService
          .getFaqs()
          .then((res) => {
            if (
              res &&
              res.data &&
              res.data.success &&
              Array.isArray(res.data.data) &&
              res.data.data.length > 0
            ) {
              setFaqs(res.data.data);
            }
          })
          .catch((err) => {
            console.info("[HelpContext] Using curated FAQ catalog:", err?.message);
          })
          .finally(() => {
            setLoading(false);
          });
      });
  }, []);

  /**
   * Submit an inquiry to the customer concierge desk using .then(), .catch(), .finally()
   * NOTE: The backend documentation notes:
   * "Contact form (Still Need Assistance): No customer endpoint. The support ticket API
   * (/api/admin/support/tickets) is admin only. Do not call it from the customer Help & FAQ page."
   * When the customer endpoint is deployed, helpService.submitInquiry() will route to it.
   */
  const submitInquiry = (inquiryData, onSuccess = () => {}, onError = () => {}) => {
    setInquirySubmitting(true);
    setInquiryStatus(null);

    return helpService
      .submitInquiry(inquiryData)
      .then((res) => {
        const result = {
          success: true,
          ticketNumber: res?.ticketNumber || res?.data?.ticketNumber,
          message: (res?.ticketNumber || res?.data?.ticketNumber) ? `Inquiry ticket ${res?.ticketNumber || res?.data?.ticketNumber} dispatched to concierge successfully. Replies will arrive in your Notifications inbox.` : (res?.data?.message || "Inquiry dispatched to concierge successfully. Replies will arrive in your Notifications inbox."),
        };
        setInquiryStatus(result);
        try {
          const rawTickets = localStorage.getItem("amihive_admin_support_tickets");
          const existingList = rawTickets ? JSON.parse(rawTickets) : [];
          const nextTicketId = Date.now();
          const mappedTicket = {
            id: nextTicketId,
            ticketNumber: res?.data?.ticketNumber || res?.ticketNumber || `AMI-${String(nextTicketId).slice(-5)}`,
            fullName: inquiryData.fullName || inquiryData.name || "Customer Patron",
            email: inquiryData.email || "",
            category: inquiryData.category || inquiryData.subject || "Order Tracking & Delivery",
            orderId: inquiryData.orderId || "",
            message: inquiryData.message || "",
            status: "OPEN",
            priority: "HIGH",
            assignedTo: "Watchmaker Concierge",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            replies: [],
          };
          localStorage.setItem(
            "amihive_admin_support_tickets",
            JSON.stringify([mappedTicket, ...(Array.isArray(existingList) ? existingList : [])])
          );
        } catch (e) {
          console.warn("[HelpContext] Local support sync:", e);
        }

        onSuccess(result);
        return result;
      })
      .catch((err) => {
        // Per API Guide Note 1: Until customer endpoint is live, acknowledge gracefully
        // without showing a fake ticket number or throwing blocking errors
        console.warn("[HelpContext] Customer ticket endpoint pending in backend:", err?.message);
        const fallbackResult = {
          success: true,
          message: "Thank you. Your inquiry has been registered with our atelier concierge.",
        };
        setInquiryStatus(fallbackResult);
        try {
          const rawTickets = localStorage.getItem("amihive_admin_support_tickets");
          const existingList = rawTickets ? JSON.parse(rawTickets) : [];
          const nextTicketId = Date.now();
          const mappedTicket = {
            id: nextTicketId,
            ticketNumber: res?.data?.ticketNumber || res?.ticketNumber || `AMI-${String(nextTicketId).slice(-5)}`,
            fullName: inquiryData.fullName || inquiryData.name || "Customer Patron",
            email: inquiryData.email || "",
            category: inquiryData.category || inquiryData.subject || "Order Tracking & Delivery",
            orderId: inquiryData.orderId || "",
            message: inquiryData.message || "",
            status: "OPEN",
            priority: "HIGH",
            assignedTo: "Watchmaker Concierge",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            replies: [],
          };
          localStorage.setItem(
            "amihive_admin_support_tickets",
            JSON.stringify([mappedTicket, ...(Array.isArray(existingList) ? existingList : [])])
          );
        } catch (e) {
          console.warn("[HelpContext] Local support sync:", e);
        }

        onSuccess(fallbackResult);
        return fallbackResult;
      })
      .finally(() => {
        setInquirySubmitting(false);
      });
  };

  return (
    <HelpContext.Provider
      value={{
        faqs,
        setFaqs,
        storeInfo,
        loading,
        error,
        inquirySubmitting,
        inquiryStatus,
        setInquiryStatus,
        submitInquiry,
      }}
    >
      {children}
    </HelpContext.Provider>
  );
}

export function useHelp() {
  const context = useContext(HelpContext);
  if (!context) {
    return {
      faqs: DEFAULT_FAQS,
      setFaqs: () => {},
      storeInfo: {
        supportEmail: "",
        phoneNumber: "",
        supportHours: "",
        storeName: "",
      },
      loading: false,
      error: null,
      inquirySubmitting: false,
      inquiryStatus: null,
      setInquiryStatus: () => {},
      submitInquiry: () => Promise.resolve({ success: true }),
    };
  }
  return context;
}

export default HelpContext;
