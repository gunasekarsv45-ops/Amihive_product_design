import React from "react";
import MasterDropdown from "../Universal/MasterDropdown";
import { GenericSettingsCard, SettingLine, Toggle } from "./SettingsShared";

export function StoreTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Localization">
        <SettingLine title="Default Language" description="Language shown across the storefront">
          <MasterDropdown
            options={["English", "Hindi", "Telugu"]}
            value={settings.defaultLanguage}
            onChange={(val) => onChange("defaultLanguage", val)}
            rightAlign
          />
        </SettingLine>
        <SettingLine title="Country / Region" description="Primary operating country">
          <MasterDropdown
            options={["India", "United States", "United Kingdom"]}
            value={settings.country}
            onChange={(val) => onChange("country", val)}
            rightAlign
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Store Preferences">
        <SettingLine title="Guest Checkout" description="Allow orders without user registration">
          <Toggle
            checked={settings.guestCheckout}
            onChange={(v) => onChange("guestCheckout", v)}
            label="Guest checkout"
          />
        </SettingLine>
        <SettingLine title="Wishlist" description="Allow customers to save products">
          <Toggle
            checked={settings.wishlist}
            onChange={(v) => onChange("wishlist", v)}
            label="Wishlist"
          />
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function PaymentsTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Payment Methods">
        <SettingLine title="Razorpay" description="Cards, UPI, net banking and wallets">
          <Toggle
            checked={settings.razorpayEnabled}
            onChange={(v) => onChange("razorpayEnabled", v)}
            label="Razorpay payment"
          />
        </SettingLine>
        <SettingLine title="Cash on Delivery" description="Collect payment on delivery">
          <Toggle
            checked={settings.codEnabled}
            onChange={(v) => onChange("codEnabled", v)}
            label="Cash on delivery"
          />
        </SettingLine>
        <SettingLine title="Stripe" description="International card payments">
          <Toggle
            checked={settings.stripeEnabled}
            onChange={(v) => onChange("stripeEnabled", v)}
            label="Stripe payment"
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Payment Preferences">
        <SettingLine title="Settlement Currency" description="Default merchant settlement currency">
          <span className="text-lg leading-6 font-extrabold text-[#123B3A]">INR (₹)</span>
        </SettingLine>
        <SettingLine title="Automatic Refunds" description="Allow eligible refunds through gateway">
          <Toggle
            checked={settings.autoRefunds}
            onChange={(v) => onChange("autoRefunds", v)}
            label="Automatic refunds"
          />
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function ShippingTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Shipping Rates">
        <SettingLine title="Standard Shipping Rate" description="Default shipping charge applied at checkout">
          <div className="inline-flex items-center border border-[#DDE9E4] rounded-lg bg-white overflow-hidden h-10 transition-all focus-within:border-[#34745F] focus-within:ring-2 focus-within:ring-[#34745F]/15">
            <span className="px-3 bg-[#f8f9fc] text-[#123B3A] text-sm font-extrabold flex items-center border-r border-[#DDE9E4] select-none h-full">₹</span>
            <input
              type="text"
              inputMode="numeric"
              value={settings.shippingRate}
              onChange={(e) => onChange("shippingRate", e.target.value.replace(/[^0-9]/g, ""))}
              className="border-0 shadow-none h-full px-3 w-[90px] text-[15px] font-bold text-[#171B1B] text-right outline-none"
            />
          </div>
        </SettingLine>
        <SettingLine title="Free Shipping Threshold" description="Order value required for free shipping">
          <div className="inline-flex items-center border border-[#DDE9E4] rounded-lg bg-white overflow-hidden h-10 transition-all focus-within:border-[#34745F] focus-within:ring-2 focus-within:ring-[#34745F]/15">
            <span className="px-3 bg-[#f8f9fc] text-[#123B3A] text-sm font-extrabold flex items-center border-r border-[#DDE9E4] select-none h-full">₹</span>
            <input
              type="text"
              inputMode="numeric"
              value={settings.freeShippingThreshold}
              onChange={(e) => onChange("freeShippingThreshold", e.target.value.replace(/[^0-9]/g, ""))}
              className="border-0 shadow-none h-full px-3 w-[90px] text-[15px] font-bold text-[#171B1B] text-right outline-none"
            />
          </div>
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Shipping Partners">
        <SettingLine title="Shiprocket" description="Primary shipping and logistics integration">
          <Toggle
            checked={settings.shiprocketEnabled}
            onChange={(v) => onChange("shiprocketEnabled", v)}
            label="Shiprocket integration"
          />
        </SettingLine>
        <SettingLine title="Delhivery" description="Optional delivery partner">
          <Toggle
            checked={settings.delhiveryEnabled}
            onChange={(v) => onChange("delhiveryEnabled", v)}
            label="Delhivery integration"
          />
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function TaxTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Tax Configuration">
        <SettingLine
          title="Default GST Rate (%)"
          description="Applied where product-specific tax is unavailable"
        >
          <div className="inline-flex items-center border border-[#DDE9E4] rounded-lg bg-white overflow-hidden h-10 transition-all focus-within:border-[#34745F] focus-within:ring-2 focus-within:ring-[#34745F]/15">
            <input
              type="text"
              inputMode="numeric"
              value={settings.defaultTaxRate}
              onChange={(e) => onChange("defaultTaxRate", e.target.value.replace(/[^0-9.]/g, ""))}
              className="border-0 shadow-none h-full px-3 w-[90px] text-[15px] font-bold text-[#171B1B] text-right outline-none"
            />
            <span className="px-3 bg-[#f8f9fc] text-[#123B3A] text-sm font-extrabold flex items-center border-l border-[#DDE9E4] select-none h-full">%</span>
          </div>
        </SettingLine>
        <SettingLine title="Prices Include Tax" description="Show tax-inclusive storefront pricing">
          <Toggle
            checked={settings.pricesIncludeTax}
            onChange={(v) => onChange("pricesIncludeTax", v)}
            label="Prices include tax"
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Tax Documents">
        <SettingLine title="GST Invoice" description="Generate tax invoices for completed orders">
          <Toggle
            checked={settings.gstInvoice}
            onChange={(v) => onChange("gstInvoice", v)}
            label="GST Invoice"
          />
        </SettingLine>
        <SettingLine title="HSN / SAC Codes" description="Maintain product tax classification">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Manage
          </button>
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function NotificationsTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Customer Notifications">
        <SettingLine title="Order Updates" description="Order confirmation, shipment and delivery emails">
          <Toggle
            checked={settings.orderEmail}
            onChange={(v) => onChange("orderEmail", v)}
            label="Order updates"
          />
        </SettingLine>
        <SettingLine title="Promotional Emails" description="Marketing and campaign emails">
          <Toggle
            checked={settings.promoEmail}
            onChange={(v) => onChange("promoEmail", v)}
            label="Promotional emails"
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Admin Notifications">
        <SettingLine title="Push Notifications" description="Operational alerts in the admin console">
          <Toggle
            checked={settings.pushNotifications}
            onChange={(v) => onChange("pushNotifications", v)}
            label="Push notifications"
          />
        </SettingLine>
        <SettingLine title="Notification Templates" description="Manage email and SMS templates">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Manage
          </button>
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function UsersTab({ settings, onChange, totalUsers = 0, defaultRole = "—" }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Users & Roles">
        <SettingLine
          title="Admin Users"
          description={
            <span>
              <strong className="font-extrabold text-[#123B3A]">{totalUsers}</strong> administrators and staff accounts
            </span>
          }
        >
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Manage Users
          </button>
        </SettingLine>
        <SettingLine title="Roles & Permissions" description="Control access by role">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Manage Roles
          </button>
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Access Policy">
        <SettingLine title="Allow Admin Invitations" description="Permit authorized admins to invite staff">
          <Toggle
            checked={settings.allowAdminInvites}
            onChange={(v) => onChange("allowAdminInvites", v)}
            label="Admin invitations"
          />
        </SettingLine>
        <SettingLine title="Default New User Role" description="Applied to newly invited staff">
          <strong className="text-base font-bold text-[#171B1B]">{defaultRole}</strong>
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function SecurityTab({ settings, onChange, minPasswordLength = null }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Authentication">
        <SettingLine title="Two-factor Authentication" description="Require an additional verification step">
          <Toggle
            checked={settings.twoFactor}
            onChange={(v) => onChange("twoFactor", v)}
            label="Two factor authentication"
          />
        </SettingLine>
        <SettingLine title="Session Timeout" description="Automatically sign out inactive admin sessions">
          <MasterDropdown
            options={["15 minutes", "30 minutes", "1 hour"]}
            value={settings.sessionTimeout || ""}
            onChange={(val) => onChange("sessionTimeout", val)}
            rightAlign
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Security Activity">
        <SettingLine title="Login History" description="Review recent login attempts">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            View History
          </button>
        </SettingLine>
        <SettingLine
          title="Password Policy"
          description={
            minPasswordLength ? (
              <span>
                Minimum <strong className="font-extrabold text-[#123B3A]">{minPasswordLength}</strong> characters with mixed character types
              </span>
            ) : (
              <span>Standard security policy with mixed character types</span>
            )
          }
        >
          <span className="inline-flex px-2 py-0.5 rounded-full bg-[#34745F]/[0.12] text-[#34745F] text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap">
            {minPasswordLength ? "Enforced" : "Standard"}
          </span>
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function IntegrationsTab({ settings, onChange }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="Connected Integrations">
        <SettingLine title="Razorpay" description="Payments gateway integration">
          <Toggle
            checked={settings.razorpayIntegration}
            onChange={(v) => onChange("razorpayIntegration", v)}
            label="Razorpay integration"
          />
        </SettingLine>
        <SettingLine title="Shiprocket" description="Shipping & logistics partner">
          <Toggle
            checked={settings.shiprocketIntegration}
            onChange={(v) => onChange("shiprocketIntegration", v)}
            label="Shiprocket integration"
          />
        </SettingLine>
        <SettingLine title="Google Analytics" description="Storefront analytics & tracking">
          <Toggle
            checked={settings.gaIntegration}
            onChange={(v) => onChange("gaIntegration", v)}
            label="Google Analytics integration"
          />
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Integration Management">
        <SettingLine title="Connection Health" description="All critical integrations are operational">
          <span className="inline-flex px-2 py-0.5 rounded-full bg-[#34745F]/[0.12] text-[#34745F] text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap">
            Healthy
          </span>
        </SettingLine>
        <SettingLine title="Manage Integrations" description="Add, remove or reconfigure services">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Open
          </button>
        </SettingLine>
      </GenericSettingsCard>
    </div>
  );
}

export function ApiTab({ apiKey = "", webhooks = [], onToast }) {
  return (
    <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4">
      <GenericSettingsCard title="API Access">
        <SettingLine title="Production API Key" description="Use only in secure server environments">
          <div className="flex items-center gap-2">
            <code className="px-3 py-2 rounded-lg bg-[#f5f7fb] text-[#171B1B] text-[12.5px] font-mono font-semibold">
              {apiKey
                ? `${apiKey.slice(0, 8)}••••••••••••${apiKey.slice(-2)}`
                : "No API key configured"}
            </code>
            {apiKey && (
              <button
                type="button"
                className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer"
                onClick={() => onToast && onToast("API key copied to clipboard.")}
              >
                Copy
              </button>
            )}
          </div>
        </SettingLine>
        <SettingLine title="Rotate API Key" description="Invalidates the current key immediately">
          <button type="button" className="h-[38px] px-4 border border-[#DDE9E4] rounded-lg bg-white text-[#171B1B] text-xs font-bold tracking-[0.05em] uppercase transition-all hover:bg-[#f8f9fe] hover:border-[#c2c6d5] cursor-pointer">
            Rotate
          </button>
        </SettingLine>
      </GenericSettingsCard>
      <GenericSettingsCard title="Webhooks">
        {webhooks && webhooks.length > 0 ? (
          webhooks.map((wh) => (
            <SettingLine key={wh.name} title={wh.name} description={wh.endpoint}>
              <span className={`inline-flex px-2 py-0.5 rounded-full ${wh.status === "ACTIVE" ? "bg-[#34745F]/[0.12] text-[#34745F]" : "bg-gray-100 text-gray-500"} text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap`}>
                {wh.status || "Inactive"}
              </span>
            </SettingLine>
          ))
        ) : (
          <div className="py-6 text-center text-sm text-[#707776]">
            No active webhooks configured
          </div>
        )}
      </GenericSettingsCard>
    </div>
  );
}
