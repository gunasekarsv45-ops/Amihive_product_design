import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminSettingsService, {
  apiToUi,
  uiToApi,
  DEFAULT_EMPTY_SETTINGS,
} from "../services/Admin/adminSettingsService";

const AdminSettingsContext = createContext(null);

export function AdminSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_EMPTY_SETTINGS);
  const [savedSettings, setSavedSettings] = useState(DEFAULT_EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const [logoPreview, setLogoPreview] = useState("/store-logo.svg");
  const [logoName, setLogoName] = useState("");
  const [faviconPreview, setFaviconPreview] = useState("/favicon.svg");
  const [faviconName, setFaviconName] = useState("");
  const [savedLogo, setSavedLogo] = useState("/store-logo.svg");
  const [savedFavicon, setSavedFavicon] = useState("/favicon.svg");

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(window.__adminSettingsToastTimer);
    window.__adminSettingsToastTimer = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * Endpoint 1: GET /api/admin/settings
   * Loads the single store settings record on page mount.
   * Uses .then(), .catch(), .finally()
   */
  const loadSettings = useCallback(() => {
    setLoading(true);
    setError(null);

    return adminSettingsService
      .getSettings()
      .then((data) => {
        const uiSettings = apiToUi(data);
        setSettings(uiSettings);
        setSavedSettings(uiSettings);
        const resolvedLogo = uiSettings.storeLogoUrl || "/store-logo.svg";
        const resolvedFavicon = uiSettings.faviconUrl || "/favicon.svg";
        setLogoPreview(resolvedLogo);
        setSavedLogo(resolvedLogo);
        setFaviconPreview(resolvedFavicon);
        setSavedFavicon(resolvedFavicon);
        return uiSettings;
      })
      .catch((err) => {
        console.error("[AdminSettingsContext] Error loading settings:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with an administrator account.");
          showToast("Admin access required.");
        } else {
          setError(err?.message || "Failed to load store settings from server.");
          showToast(err?.message || "Failed to load store settings.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  /**
   * Updates a single setting field in working UI state
   */
  const updateSetting = useCallback((key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  }, []);

  /**
   * Validates settings before sending to the backend API.
   * Backend accepts anything, so client-side validation protects data integrity.
   */
  const validateSettings = useCallback(
    (toValidate = settings) => {
      if (!toValidate.storeName || !String(toValidate.storeName).trim()) {
        showToast("Store name is required.");
        return false;
      }

      if (!toValidate.supportEmail || !String(toValidate.supportEmail).trim()) {
        showToast("Support email is required.");
        return false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(String(toValidate.supportEmail).trim())) {
        showToast("Please enter a valid support email address.");
        return false;
      }

      const tax = Number(toValidate.defaultTaxRate);
      if (isNaN(tax) || tax < 0 || tax > 100) {
        showToast("Default tax rate must be between 0 and 100%.");
        return false;
      }

      const shipping = Number(toValidate.shippingRate);
      if (isNaN(shipping) || shipping < 0) {
        showToast("Shipping rate must be 0 or greater.");
        return false;
      }

      const threshold = Number(toValidate.freeShippingThreshold);
      if (isNaN(threshold) || threshold < 0) {
        showToast("Free shipping threshold must be 0 or greater.");
        return false;
      }

      return true;
    },
    [settings, showToast]
  );

  /**
   * Endpoint 2: PUT /api/admin/settings
   * Saves modified fields to backend using .then(), .catch(), .finally()
   */
  const saveSettings = useCallback(
    (customPayload = null) => {
      const targetSettings = customPayload || settings;

      if (!validateSettings(targetSettings)) {
        return Promise.reject(new Error("Validation failed"));
      }

      setSaving(true);
      const apiPayload = uiToApi(targetSettings);

      return adminSettingsService
        .updateSettings(apiPayload)
        .then((updatedDto) => {
          const freshUiSettings = apiToUi(updatedDto);
          setSavedSettings(freshUiSettings);
          setSettings(freshUiSettings);
          setSavedLogo(logoPreview);
          setSavedFavicon(faviconPreview);
          return freshUiSettings;
        })
        .catch((err) => {
          console.error("[AdminSettingsContext] Error saving settings:", err);
          showToast(err?.message || "Failed to save settings.");
          throw err;
        })
        .finally(() => {
          setSaving(false);
        });
    },
    [settings, validateSettings, logoPreview, faviconPreview, showToast]
  );

  /**
   * Discards uncommitted modifications and rolls back to last saved state
   */
  const rollbackSettings = useCallback(() => {
    setSettings(savedSettings);
    setLogoPreview(savedLogo || "/store-logo.svg");
    setFaviconPreview(savedFavicon || "/favicon.svg");
    showToast("Changes rolled back to previous state.");
  }, [savedSettings, savedLogo, savedFavicon, showToast]);

  const dirty = useMemo(() => {
    return (
      JSON.stringify(settings) !== JSON.stringify(savedSettings) ||
      logoPreview !== savedLogo ||
      faviconPreview !== savedFavicon
    );
  }, [settings, savedSettings, logoPreview, savedLogo, faviconPreview, savedFavicon]);

  const value = {
    settings,
    setSettings,
    savedSettings,
    loading,
    saving,
    error,
    dirty,
    toast,
    logoPreview,
    setLogoPreview,
    logoName,
    setLogoName,
    faviconPreview,
    setFaviconPreview,
    faviconName,
    setFaviconName,
    savedLogo,
    savedFavicon,
    loadSettings,
    updateSetting,
    saveSettings,
    rollbackSettings,
    showToast,
  };

  return (
    <AdminSettingsContext.Provider value={value}>
      {children}
    </AdminSettingsContext.Provider>
  );
}

export function useAdminSettings() {
  const context = useContext(AdminSettingsContext);
  if (!context) {
    throw new Error("useAdminSettings must be used within an AdminSettingsProvider");
  }
  return context;
}

export default AdminSettingsContext;
