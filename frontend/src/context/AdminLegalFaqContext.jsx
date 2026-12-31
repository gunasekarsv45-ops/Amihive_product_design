import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminLegalFaqService, {
  DEFAULT_POLICIES,
} from "../services/Admin/adminLegalFaqService";
import helpService from "../services/Customer/helpService";
import { DEFAULT_FAQS } from "./HelpContext";

const AdminLegalFaqContext = createContext(null);

export function AdminLegalFaqProvider({ children }) {
  const [faqs, setFaqs] = useState([]);
  const [savedFaqs, setSavedFaqs] = useState([]);
  const [policies, setPolicies] = useState(DEFAULT_POLICIES);
  const [savedPolicies, setSavedPolicies] = useState(DEFAULT_POLICIES);
  const [storeInfo, setStoreInfo] = useState({
    storeName: "",
    supportEmail: "",
    phoneNumber: "",
    currency: "",
    freeShippingThreshold: 0,
  });

  const [activeTab, setActiveTab] = useState("faqs"); // 'faqs' | 'policies'
  const [activePolicyKey, setActivePolicyKey] = useState("terms");
  const [previewModalPolicy, setPreviewModalPolicy] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    clearTimeout(window.__adminLegalFaqToastTimer);
    window.__adminLegalFaqToastTimer = setTimeout(() => {
      setToastMessage("");
    }, 3200);
  }, []);

  /**
   * Load store info, FAQs, and Policies using .then(), .catch(), .finally()
   */
  const loadInitialData = useCallback(() => {
    setLoading(true);

    helpService
      .getStoreInfo()
      .then((res) => {
        const info = res?.data || res || {};
        if (info && typeof info === "object") {
          setStoreInfo((prev) => ({
            ...prev,
            storeName: info.storeName || prev.storeName,
            supportEmail: info.supportEmail || prev.supportEmail,
            phoneNumber: info.phoneNumber || prev.phoneNumber,
            currency: info.currency || prev.currency,
            freeShippingThreshold:
              info.freeShippingThreshold != null
                ? info.freeShippingThreshold
                : prev.freeShippingThreshold,
          }));
        }
      })
      .catch((err) => {
        console.warn("[AdminLegalFaqContext] Store info fallback:", err?.message);
      })
      .finally(() => {
        adminLegalFaqService
          .getFaqs()
          .then((faqData) => {
            const list = Array.isArray(faqData) ? faqData : [];
            setFaqs(list);
            setSavedFaqs(list);
          })
          .catch((err) => {
            console.warn("[AdminLegalFaqContext] FAQ load fallback:", err?.message);
            setFaqs([]);
            setSavedFaqs([]);
          })
          .finally(() => {
            adminLegalFaqService
              .getPolicies()
              .then((pData) => {
                const pols = pData || DEFAULT_POLICIES;
                setPolicies(pols);
                setSavedPolicies(pols);
              })
              .catch((err) => {
                console.warn("[AdminLegalFaqContext] Policies load fallback:", err?.message);
                setPolicies(DEFAULT_POLICIES);
                setSavedPolicies(DEFAULT_POLICIES);
              })
              .finally(() => {
                setLoading(false);
              });
          });
      });
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Dirty check
  const isDirty = useMemo(() => {
    return (
      JSON.stringify(faqs) !== JSON.stringify(savedFaqs) ||
      JSON.stringify(policies) !== JSON.stringify(savedPolicies)
    );
  }, [faqs, savedFaqs, policies, savedPolicies]);

  // ── FAQ Operations ──────────────────────────────────────────────

  const addFaq = useCallback((newFaq) => {
    setFaqs((prev) => [newFaq, ...prev]);
  }, []);

  const updateFaq = useCallback((id, updatedFaq) => {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...updatedFaq } : f)));
  }, []);

  const deleteFaq = useCallback((id) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const togglePopularFaq = useCallback((id) => {
    setFaqs((prev) =>
      prev.map((f) => (f.id === id ? { ...f, popular: !f.popular } : f))
    );
  }, []);

  // ── Policy Operations ───────────────────────────────────────────

  const updatePolicyMetadata = useCallback((policyKey, field, value) => {
    setPolicies((prev) => {
      const current = prev[policyKey] || DEFAULT_POLICIES[policyKey];
      return {
        ...prev,
        [policyKey]: {
          ...current,
          [field]: value,
        },
      };
    });
  }, []);

  const updatePolicySection = useCallback((policyKey, sectionId, field, value) => {
    setPolicies((prev) => {
      const current = prev[policyKey] || DEFAULT_POLICIES[policyKey];
      const updatedSections = (current.sections || []).map((sec) =>
        sec.id === sectionId ? { ...sec, [field]: value } : sec
      );
      return {
        ...prev,
        [policyKey]: {
          ...current,
          sections: updatedSections,
        },
      };
    });
  }, []);

  const addPolicySection = useCallback((policyKey) => {
    setPolicies((prev) => {
      const current = prev[policyKey] || DEFAULT_POLICIES[policyKey];
      const count = (current.sections || []).length + 1;
      const newSection = {
        id: `${policyKey}-${Date.now()}`,
        heading: `${count}. New Policy Clause`,
        content:
          "Enter comprehensive horological terms, protocol conditions, and legal stipulations for this clause...",
      };
      return {
        ...prev,
        [policyKey]: {
          ...current,
          sections: [...(current.sections || []), newSection],
        },
      };
    });
  }, []);

  const deletePolicySection = useCallback((policyKey, sectionId) => {
    setPolicies((prev) => {
      const current = prev[policyKey] || DEFAULT_POLICIES[policyKey];
      const updated = (current.sections || []).filter((s) => s.id !== sectionId);
      return {
        ...prev,
        [policyKey]: {
          ...current,
          sections: updated,
        },
      };
    });
  }, []);

  const movePolicySection = useCallback((policyKey, index, direction) => {
    setPolicies((prev) => {
      const current = prev[policyKey] || DEFAULT_POLICIES[policyKey];
      const sections = [...(current.sections || [])];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= sections.length) return prev;
      const temp = sections[index];
      sections[index] = sections[targetIndex];
      sections[targetIndex] = temp;
      return {
        ...prev,
        [policyKey]: {
          ...current,
          sections,
        },
      };
    });
  }, []);

  const resetSinglePolicy = useCallback((policyKey) => {
    const defaultData = DEFAULT_POLICIES[policyKey];
    if (defaultData) {
      setPolicies((prev) => ({
        ...prev,
        [policyKey]: defaultData,
      }));
    }
  }, []);

  // ── Global Save and Reset with .then(), .catch(), .finally() ────

  const saveAllChanges = useCallback(() => {
    setSaving(true);

    return adminLegalFaqService
      .saveFaqs(faqs)
      .then(() => {
        return adminLegalFaqService.savePolicies(policies);
      })
      .then(() => {
        setSavedFaqs(faqs);
        setSavedPolicies(policies);
        showToast("FAQs & Legal Policies saved successfully! Storefront synchronized.");
      })
      .catch((err) => {
        console.error("[AdminLegalFaqContext] Save error:", err);
        showToast(err?.message || "Failed to save changes. Please try again.");
        throw err;
      })
      .finally(() => {
        setSaving(false);
      });
  }, [faqs, policies, showToast]);

  const resetAllToDefaults = useCallback(() => {
    setSaving(true);

    return adminLegalFaqService
      .resetFaqsToDefault()
      .then((defaultFaqs) => {
        setFaqs(defaultFaqs);
        setSavedFaqs(defaultFaqs);
        return adminLegalFaqService.resetPoliciesToDefault();
      })
      .then((defaultPolicies) => {
        setPolicies(defaultPolicies);
        setSavedPolicies(defaultPolicies);
        showToast("Restored all FAQs and Legal Policies to factory defaults.");
      })
      .catch((err) => {
        console.error("[AdminLegalFaqContext] Reset error:", err);
        showToast("Failed to reset defaults.");
      })
      .finally(() => {
        setSaving(false);
      });
  }, [showToast]);

  const value = {
    faqs,
    setFaqs,
    policies,
    setPolicies,
    storeInfo,
    activeTab,
    setActiveTab,
    activePolicyKey,
    setActivePolicyKey,
    previewModalPolicy,
    setPreviewModalPolicy,
    loading,
    saving,
    isDirty,
    toastMessage,
    showToast,
    addFaq,
    updateFaq,
    deleteFaq,
    togglePopularFaq,
    updatePolicyMetadata,
    updatePolicySection,
    addPolicySection,
    deletePolicySection,
    movePolicySection,
    resetSinglePolicy,
    saveAllChanges,
    resetAllToDefaults,
    reload: loadInitialData,
  };

  return (
    <AdminLegalFaqContext.Provider value={value}>
      {children}
    </AdminLegalFaqContext.Provider>
  );
}

export function useAdminLegalFaqs() {
  const context = useContext(AdminLegalFaqContext);
  if (!context) {
    throw new Error(
      "useAdminLegalFaqs must be used within an AdminLegalFaqProvider"
    );
  }
  return context;
}

export default AdminLegalFaqContext;
