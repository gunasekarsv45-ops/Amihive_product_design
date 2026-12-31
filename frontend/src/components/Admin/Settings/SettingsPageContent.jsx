import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import SettingsPageHeader from "./SettingsPageHeader";
import SettingsTabs from "./SettingsTabs";
import SettingsContent from "./SettingsContent";
import ActionModal from "./ActionModal";
import SaveSummaryModal from "./SaveSummaryModal";
import SettingsToast from "./SettingsToast";
import { useAdminSettings } from "../../../context/AdminSettingsContext";
import { uploadImage } from "../../../services/Admin/adminUploadService";

export default function SettingsPageContent({ navHandlerRef }) {
  const navigate = useNavigate();

  const {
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
    updateSetting,
    saveSettings: ctxSaveSettings,
    rollbackSettings: ctxRollbackSettings,
    showToast,
  } = useAdminSettings();

  const [activeTab, setActiveTab] = useState("general");
  const [actionModal, setActionModal] = useState(null);
  const [showSaveSummaryModal, setShowSaveSummaryModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const importRef = useRef(null);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const handleNavigate = (targetPath) => {
    if (targetPath === "/settings") return;
    if (dirty) {
      setPendingNavigation(targetPath);
      setShowSaveSummaryModal(true);
    } else {
      navigate(targetPath);
    }
  };

  useEffect(() => {
    if (navHandlerRef) {
      navHandlerRef.current = handleNavigate;
    }
  });

  const changedFields = useMemo(() => {
    const diffs = [];
    const fieldLabels = {
      storeName: "Store Name",
      supportEmail: "Support Email",
      phone: "Phone Number",
      businessType: "Business Type",
      currency: "Currency",
      timezone: "Timezone",
      dateFormat: "Date Format",
      timeFormat: "Time Format",
      description: "Store Description",
      storeMode: "Store Mode",
      maintenanceMode: "Maintenance Mode",
      publicVisibility: "Public Visibility",
      productReviews: "Product Reviews",
      guestCheckout: "Guest Checkout",
      wishlist: "Wishlist",
      defaultLanguage: "Default Language",
      country: "Country / Region",
      defaultTaxRate: "Default GST Rate (%)",
      shippingRate: "Standard Shipping Rate",
      freeShippingThreshold: "Free Shipping Threshold",
      orderEmail: "Order Updates Email",
      promoEmail: "Promotional Emails",
      pushNotifications: "Push Notifications",
      twoFactor: "Two-Factor Authentication",
      sessionTimeout: "Session Timeout",
      allowAdminInvites: "Allow Admin Invitations",
      razorpayEnabled: "Razorpay Payment",
      codEnabled: "Cash on Delivery",
      stripeEnabled: "Stripe Payment",
      autoRefunds: "Automatic Refunds",
      shiprocketEnabled: "Shiprocket Partner",
      delhiveryEnabled: "Delhivery Partner",
      pricesIncludeTax: "Prices Include Tax",
      gstInvoice: "GST Invoice",
      razorpayIntegration: "Razorpay Integration",
      shiprocketIntegration: "Shiprocket Integration",
      gaIntegration: "Google Analytics Integration",
    };

    const formatVal = (val) => {
      if (val === true) return "Yes (Enabled)";
      if (val === false) return "No (Disabled)";
      if (val === "" || val === null || val === undefined) return "(Empty)";
      return String(val);
    };

    Object.keys(settings).forEach((key) => {
      if (settings[key] !== savedSettings[key]) {
        diffs.push({
          key,
          label: fieldLabels[key] || key,
          oldValue: formatVal(savedSettings[key]),
          newValue: formatVal(settings[key]),
        });
      }
    });

    if (logoPreview !== savedLogo) {
      diffs.push({
        key: "logo",
        label: "Store Logo",
        oldValue: savedLogo ? "Previous Logo" : "Default Logo",
        newValue: logoName ? logoName : "New Uploaded Logo",
      });
    }

    if (faviconPreview !== savedFavicon) {
      diffs.push({
        key: "favicon",
        label: "Favicon",
        oldValue: savedFavicon ? "Previous Favicon" : "Default Favicon",
        newValue: faviconName ? faviconName : "New Uploaded Favicon",
      });
    }

    return diffs;
  }, [
    settings,
    savedSettings,
    logoPreview,
    savedLogo,
    faviconPreview,
    savedFavicon,
    logoName,
    faviconName,
  ]);

  const readImage = (file, setPreview, setName, fieldKey) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("Please choose an image smaller than 5 MB.");
      return;
    }
    setName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setPreview(dataUrl);
      if (fieldKey) updateSetting(fieldKey, dataUrl);
    };
    reader.readAsDataURL(file);

    uploadImage(file, "general")
      .then((uploadedUrl) => {
        if (uploadedUrl) {
          setPreview(uploadedUrl);
          if (fieldKey) updateSetting(fieldKey, uploadedUrl);
        }
      })
      .catch((err) => {
        console.warn("[SettingsPageContent] Upload fallback to local preview:", err?.message);
      });
  };

  const saveSettings = () => {
    if (!dirty) {
      showToast("All settings are already saved.");
      return;
    }
    setShowSaveSummaryModal(true);
  };

  const confirmSaveSettings = () => {
    const count = changedFields.length;
    const targetPayload = {
      ...settings,
      storeLogoUrl: logoPreview,
      faviconUrl: faviconPreview,
    };
    ctxSaveSettings(targetPayload)
      .then(() => {
        showToast(`${count} ${count === 1 ? "setting" : "settings"} saved successfully.`);
        if (pendingNavigation) {
          const dest = pendingNavigation;
          setPendingNavigation(null);
          navigate(dest);
        }
      })
      .catch((err) => {
        console.error("Save settings error:", err);
      })
      .finally(() => {
        setShowSaveSummaryModal(false);
      });
  };

  const rollbackSettings = () => {
    ctxRollbackSettings();
    setShowSaveSummaryModal(false);
    if (pendingNavigation) {
      const dest = pendingNavigation;
      setPendingNavigation(null);
      navigate(dest);
    }
  };

  const exportSettings = () => {
    const payload = { version: 1, exportedAt: new Date().toISOString(), settings };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "amihive-settings.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Settings exported.");
  };

  const importSettings = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed.settings || typeof parsed.settings !== "object")
          throw new Error("Invalid file");
        setSettings((current) => ({ ...current, ...parsed.settings }));
        showToast("Settings imported. Review and save changes.");
      } catch {
        showToast("Invalid settings file.");
      }
    };
    reader.readAsText(file);
  };

  const handleQuickAction = (action) => {
    if (action === "export") {
      exportSettings();
      return;
    }
    if (action === "import") {
      importRef.current?.click();
      return;
    }
    setActionModal(action);
  };

  const confirmAction = (action) => {
    if (action === "cache") showToast("Cache cleared successfully.");
    if (action === "backup") showToast("Backup created successfully.");
    setActionModal(null);
  };

  return (
    <>
      <div className="p-[22px_28px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',system-ui,sans-serif]">
        <div className="bg-white border border-[#DDE9E4] rounded-2xl shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-[22px_24px_0] max-md:p-[16px_14px_0] mb-[22px] max-md:mb-4 max-md:rounded-xl">
          <SettingsPageHeader dirty={dirty} onSave={saveSettings} />
          <SettingsTabs active={activeTab} onChange={setActiveTab} />
        </div>
        <SettingsContent
          loading={loading}
          active={activeTab}
          settings={settings}
          onChange={updateSetting}
          logo={logoPreview}
          logoName={logoName}
          onLogoUpload={(file) => readImage(file, setLogoPreview, setLogoName, "storeLogoUrl")}
          favicon={faviconPreview}
          faviconName={faviconName}
          onFaviconUpload={(file) => readImage(file, setFaviconPreview, setFaviconName, "faviconUrl")}
          onQuickAction={handleQuickAction}
          onToast={showToast}
        />
      </div>

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          importSettings(event.target.files?.[0] || null);
          event.target.value = "";
        }}
      />

      <AnimatePresence>
        {showSaveSummaryModal && (
          <SaveSummaryModal
            changes={changedFields}
            isNavigating={Boolean(pendingNavigation)}
            onClose={() => {
              setShowSaveSummaryModal(false);
              setPendingNavigation(null);
            }}
            onConfirm={confirmSaveSettings}
            onRollback={rollbackSettings}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {actionModal && (
          <ActionModal
            action={actionModal}
            onClose={() => setActionModal(null)}
            onConfirm={confirmAction}
          />
        )}
      </AnimatePresence>

      <SettingsToast toast={toast} />
    </>
  );
}
