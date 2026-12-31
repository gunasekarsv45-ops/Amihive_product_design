import React from "react";
import GeneralSettings from "./GeneralSettings";
import SettingsSkeleton from "./SettingsSkeleton";
import {
  ApiTab,
  IntegrationsTab,
  NotificationsTab,
  PaymentsTab,
  SecurityTab,
  ShippingTab,
  StoreTab,
  TaxTab,
  UsersTab,
} from "./SettingsTabsContent";

export default function SettingsContent({
  loading = false,
  active,
  settings,
  onChange,
  onToast,
  ...generalProps
}) {
  if (loading) return <SettingsSkeleton />;
  if (active === "general") {
    return (
      <GeneralSettings
        settings={settings}
        onChange={onChange}
        onQuickAction={generalProps.onQuickAction}
        {...generalProps}
      />
    );
  }
  if (active === "store") return <StoreTab settings={settings} onChange={onChange} />;
  if (active === "payments") return <PaymentsTab settings={settings} onChange={onChange} />;
  if (active === "shipping") return <ShippingTab settings={settings} onChange={onChange} />;
  if (active === "tax") return <TaxTab settings={settings} onChange={onChange} />;
  if (active === "notifications") return <NotificationsTab settings={settings} onChange={onChange} />;
  if (active === "users") {
    return (
      <UsersTab
        settings={settings}
        onChange={onChange}
        totalUsers={generalProps.totalUsers}
        defaultRole={generalProps.defaultRole}
      />
    );
  }
  if (active === "security") {
    return (
      <SecurityTab
        settings={settings}
        onChange={onChange}
        minPasswordLength={generalProps.minPasswordLength}
      />
    );
  }
  if (active === "integrations") return <IntegrationsTab settings={settings} onChange={onChange} />;
  return (
    <ApiTab
      apiKey={generalProps.apiKey}
      webhooks={generalProps.webhooks}
      onToast={onToast}
    />
  );
}
