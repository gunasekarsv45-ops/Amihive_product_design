import React from "react";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiChevronDown,
  FiDatabase,
  FiDownload,
  FiGlobe,
  FiGrid,
  FiLink,
  FiMail,
  FiPhone,
  FiShield,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { Field, StatusRow, Toggle } from "./SettingsShared";
import UploadBlock from "./UploadBlock";

export function StoreInformationCard({
  settings,
  onChange,
}) {
  return (
    <section className="border border-[#DDE9E4] rounded-[14px] bg-white shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-5">
      <h2 className="m-0 mb-4 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">
        Store Information
      </h2>
      <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-[14px_16px]">
        <Field label="Store Name" required>
          <input
            className="w-full h-[42px] px-3.5 border border-[#DDE9E4] rounded-lg bg-white outline-none text-sm font-medium text-[#171B1B] transition-all focus:border-[#34745F] focus:ring-2 focus:ring-[#34745F]/15"
            value={settings.storeName || ""}
            placeholder="e.g. AMIHIVE Store"
            onChange={(e) => onChange("storeName", e.target.value)}
          />
        </Field>
        <Field label="Support Email" required>
          <input
            type="email"
            className="w-full h-[42px] px-3.5 border border-[#DDE9E4] rounded-lg bg-white outline-none text-sm font-medium text-[#171B1B] transition-all focus:border-[#34745F] focus:ring-2 focus:ring-[#34745F]/15"
            value={settings.supportEmail || ""}
            placeholder="support@example.com"
            onChange={(e) => onChange("supportEmail", e.target.value)}
          />
        </Field>
        <Field label="Phone Number">
          <input
            className="w-full h-[42px] px-3.5 border border-[#DDE9E4] rounded-lg bg-white outline-none text-sm font-medium text-[#171B1B] transition-all focus:border-[#34745F] focus:ring-2 focus:ring-[#34745F]/15"
            value={settings.phone || ""}
            placeholder="+91 00000 00000"
            onChange={(e) => onChange("phone", e.target.value)}
          />
        </Field>
        <Field label="Business Type">
          <MasterDropdown
            options={["Private Limited Company", "Partnership", "Proprietorship", "LLP"]}
            value={settings.businessType || ""}
            onChange={(val) => onChange("businessType", val)}
          />
        </Field>
        <Field label="Currency" required>
          <MasterDropdown
            options={["INR (₹) – Indian Rupee", "USD ($) – US Dollar", "EUR (€) – Euro"]}
            value={settings.currency || ""}
            onChange={(val) => onChange("currency", val)}
          />
        </Field>
        <Field label="Timezone" required>
          <MasterDropdown
            options={[
              "(GMT+05:30) Asia/Kolkata",
              "(GMT+00:00) UTC",
              "(GMT-05:00) America/New_York",
            ]}
            value={settings.timezone || ""}
            onChange={(val) => onChange("timezone", val)}
          />
        </Field>
        <Field label="Date Format">
          <MasterDropdown
            options={["May 18, 2025", "18 May 2025", "18/05/2025", "2025-05-18"]}
            value={settings.dateFormat || ""}
            onChange={(val) => onChange("dateFormat", val)}
          />
        </Field>
        <Field label="Time Format">
          <MasterDropdown
            options={["12 Hour (02:30 PM)", "24 Hour (14:30)"]}
            value={settings.timeFormat || ""}
            onChange={(val) => onChange("timeFormat", val)}
          />
        </Field>
        <Field label="Store Description" full>
          <div className="relative">
            <textarea
              maxLength={255}
              value={settings.description || ""}
              placeholder="Enter brief store description..."
              onChange={(e) => onChange("description", e.target.value)}
              className="w-full min-h-[88px] p-2.5 px-3.5 border border-[#DDE9E4] rounded-lg bg-white outline-none text-sm font-medium text-[#171B1B] resize-y transition-all focus:border-[#34745F] focus:ring-2 focus:ring-[#34745F]/15"
            />
            <span className="absolute right-3 bottom-2 text-[#707776] text-[12.5px] font-medium">
              {(settings.description || "").length}/255
            </span>
          </div>
        </Field>
      </div>
    </section>
  );
}

export function StoreBrandCard({
  logo,
  logoName,
  onLogoUpload,
  favicon,
  faviconName,
  onFaviconUpload,
}) {
  return (
    <section className="border border-[#DDE9E4] rounded-[14px] bg-white shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-5 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="m-0 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">
              Store Logo & Favicon
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[#707776] font-medium">
              Brand identity assets displayed across your storefront and admin portal
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#34745F]/[0.1] text-[#34745F] shrink-0">
            Brand Assets
          </span>
        </div>
        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3.5 mt-2">
          <UploadBlock
            type="Store Logo"
            preview={logo}
            fileName={logoName}
            onUpload={onLogoUpload}
          />
          <UploadBlock
            type="Favicon"
            preview={favicon}
            fileName={faviconName}
            onUpload={onFaviconUpload}
          />
        </div>
      </div>
    </section>
  );
}

export function StoreStatusCard({ settings, onChange }) {
  return (
    <section className="border border-[#DDE9E4] rounded-[14px] bg-white shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-5">
      <h2 className="m-0 mb-4 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">
        Store Status
      </h2>
      <StatusRow title="Store Mode" description="Choose your store operational mode">
        <MasterDropdown
          options={["Live", "Staging", "Private"]}
          value={settings.storeMode}
          onChange={(val) => onChange("storeMode", val)}
          rightAlign
        />
      </StatusRow>
      <StatusRow title="Maintenance Mode" description="Temporarily disable store access">
        <Toggle
          checked={settings.maintenanceMode}
          onChange={(v) => onChange("maintenanceMode", v)}
          label="Maintenance Mode"
        />
      </StatusRow>
      <StatusRow title="Public Visibility" description="Make store visible to everyone">
        <Toggle
          checked={settings.publicVisibility}
          onChange={(v) => onChange("publicVisibility", v)}
          label="Public Visibility"
        />
      </StatusRow>
      <StatusRow title="Enable Product Reviews" description="Allow customers to review products">
        <Toggle
          checked={settings.productReviews}
          onChange={(v) => onChange("productReviews", v)}
          label="Product Reviews"
        />
      </StatusRow>
      <StatusRow title="Enable Guest Checkout" description="Allow checkout without account">
        <Toggle
          checked={settings.guestCheckout}
          onChange={(v) => onChange("guestCheckout", v)}
          label="Guest Checkout"
        />
      </StatusRow>
      <StatusRow title="Enable Wishlist" description="Allow customers to save products">
        <Toggle
          checked={settings.wishlist}
          onChange={(v) => onChange("wishlist", v)}
          label="Wishlist"
        />
      </StatusRow>
    </section>
  );
}

export function QuickAction({ icon: Icon, tone, title, description, onClick }) {
  const toneMap = {
    purple: "bg-[#123B3A]/[0.08] text-[#123B3A]",
    green: "bg-[#34745F]/[0.12] text-[#34745F]",
    orange: "bg-[#C95F50]/[0.12] text-[#C95F50]",
    blue: "bg-[#123B3A]/[0.08] text-[#123B3A]",
  };
  const iconTone = toneMap[tone] || "bg-[#123B3A]/[0.08] text-[#123B3A]";

  return (
    <button
      className="min-h-[56px] p-2.5 px-3 border border-[#E8EFEA] rounded-[10px] bg-white grid grid-cols-[36px_1fr_auto] gap-2.5 items-center text-left transition-all hover:bg-[#f8f9fe] hover:border-[#d2dbed] cursor-pointer"
      type="button"
      onClick={onClick}
    >
      <span className={`w-9 h-9 rounded-[9px] grid place-items-center text-base shrink-0 ${iconTone}`}>
        <Icon />
      </span>
      <span className="min-w-0">
        <strong className="block text-sm font-bold tracking-[-0.005em] text-[#171B1B]">{title}</strong>
        <span className="block mt-0.5 text-[#707776] text-[12.5px] font-normal">{description}</span>
      </span>
      <FiChevronDown style={{ transform: "rotate(-90deg)", color: "#667085" }} />
    </button>
  );
}

export function QuickActionsCard({ onAction }) {
  return (
    <section className="border border-[#DDE9E4] rounded-[14px] bg-white shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-5 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="m-0 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">
              Quick Actions
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[#707776] font-medium">
              Direct tools for store maintenance and configuration
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#123B3A]/[0.08] text-[#123B3A] shrink-0">
            System Tools
          </span>
        </div>
        <div className="grid grid-cols-2 max-[600px]:grid-cols-1 gap-2.5 mt-2">
          <QuickAction
            icon={FiTrash2}
            tone="purple"
            title="Clear Cache"
            description="Remove temporary data"
            onClick={() => onAction("cache")}
          />
          <QuickAction
            icon={FiDatabase}
            tone="green"
            title="Backup Data"
            description="Create a store backup"
            onClick={() => onAction("backup")}
          />
          <QuickAction
            icon={FiDownload}
            tone="orange"
            title="Export Settings"
            description="Download store settings"
            onClick={() => onAction("export")}
          />
          <QuickAction
            icon={FiUpload}
            tone="blue"
            title="Import Settings"
            description="Upload settings file"
            onClick={() => onAction("import")}
          />
          <QuickAction
            icon={FiActivity}
            tone="blue"
            title="View Logs"
            description="Check system logs"
            onClick={() => onAction("logs")}
          />
          <QuickAction
            icon={FiShield}
            tone="green"
            title="Store Health"
            description="Check system status"
            onClick={() => onAction("health")}
          />
        </div>
      </div>
    </section>
  );
}

export function OverviewItem({ icon: Icon, tone, label, isBentoWide = false, children }) {
  const toneMap = {
    blue: "bg-[#123B3A]/[0.08] text-[#123B3A]",
    gray: "bg-[#eef0f4] text-[#707776]",
    orange: "bg-[#C95F50]/[0.12] text-[#C95F50]",
    purple: "bg-[#123B3A]/[0.08] text-[#123B3A]",
    green: "bg-[#34745F]/[0.12] text-[#34745F]",
  };
  const iconTone = toneMap[tone] || "bg-[#123B3A]/[0.08] text-[#123B3A]";

  return (
    <div
      className={`min-w-0 px-3.5 border-r border-[#E8EFEA] flex flex-col first:pl-0 last:border-r-0 last:pr-0 max-md:p-3.5 max-md:rounded-xl max-md:bg-[#f8f9fc] max-md:border max-md:border-[#DDE9E4] ${
        isBentoWide ? "max-md:col-span-2 max-md:bg-[#f0f5ff] max-md:border-[#cce0ff]" : ""
      }`}
    >
      <span className={`w-9 h-9 mb-2.5 rounded-full flex items-center justify-center text-base shrink-0 ${iconTone}`}>
        <Icon />
      </span>
      <label className="block mb-1.5 text-[#707776] text-[11px] leading-[14px] font-bold tracking-[0.07em] uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}

export function StoreOverview({ settings = {}, overview = {} }) {
  const storeUrl = settings.storeUrl || overview.storeUrl;
  const planType = overview.planType;
  const planStatus = overview.planStatus;
  const renewalDate = overview.renewalDate;
  const address = settings.address || overview.address;
  const contactEmail = settings.supportEmail || overview.supportEmail;
  const phoneNumber = settings.phone || overview.phone;
  const country = settings.country || overview.country;
  const memberSince = overview.memberSince;

  return (
    <section className="border border-[#DDE9E4] rounded-[14px] bg-white shadow-[0_4px_14px_rgba(18,59,58,0.04)] p-5 mt-7 sm:mt-8">
      <h2 className="m-0 mb-4 text-lg leading-6 tracking-[-0.015em] font-bold text-[#171B1B]">
        Store Overview
      </h2>
      <div className="grid grid-cols-[minmax(170px,1.25fr)_minmax(210px,1.6fr)_minmax(175px,1.25fr)_minmax(160px,1.1fr)_minmax(130px,0.9fr)_minmax(110px,0.8fr)_minmax(110px,0.8fr)] max-[1280px]:grid-cols-4 max-md:grid-cols-2 gap-3 mt-3.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:overflow-x-visible">
        <OverviewItem icon={FiLink} tone="blue" label="Store URL">
          {storeUrl ? (
            <a
              href={storeUrl.startsWith("http") ? storeUrl : `https://${storeUrl}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#123B3A] text-[13.5px] font-bold whitespace-nowrap inline-flex items-center gap-1 hover:underline"
            >
              {storeUrl} ↗
            </a>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiAward} tone="orange" label="Plan Type">
          {planType ? (
            <>
              <strong className="flex items-center gap-1.5 text-[#171B1B] text-sm font-bold leading-[1.45] whitespace-nowrap">
                {planType}{" "}
                <span className="inline-flex px-2 py-0.5 rounded-full bg-[#34745F]/[0.12] text-[#34745F] text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase whitespace-nowrap">
                  {planStatus || "Active"}
                </span>
              </strong>
              {renewalDate && (
                <span className="block text-[#171B1B] text-[13.5px] font-semibold leading-[1.45] mt-0.5">
                  Renews on <span className="font-semibold">{renewalDate}</span>
                </span>
              )}
            </>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiGrid} tone="gray" label="Business Address" isBentoWide>
          {address ? (
            <span className="block text-[#171B1B] text-[13.5px] font-medium leading-[1.45]">
              {address}
            </span>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiMail} tone="purple" label="Contact Email">
          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              className="text-[#123B3A] text-[13.5px] font-bold whitespace-nowrap inline-flex items-center gap-1 hover:underline"
            >
              {contactEmail}
            </a>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiPhone} tone="green" label="Phone Number">
          {phoneNumber ? (
            <span className="block text-[#171B1B] text-[13.5px] font-semibold leading-[1.45]">
              {phoneNumber}
            </span>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiGlobe} tone="blue" label="Country / Region">
          {country ? (
            <span className="block text-[#171B1B] text-[13.5px] font-medium leading-[1.45]">
              {country}
            </span>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
        <OverviewItem icon={FiCalendar} tone="gray" label="Member Since">
          {memberSince ? (
            <span className="block text-[#171B1B] text-[13.5px] font-semibold leading-[1.45]">
              {memberSince}
            </span>
          ) : (
            <span className="text-[#707776] text-[13.5px] font-medium">—</span>
          )}
        </OverviewItem>
      </div>
    </section>
  );
}

export default function GeneralSettings(props) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(310px,0.85fr)] max-[1280px]:grid-cols-1 gap-4 items-stretch">
        <div className="flex flex-col gap-4">
          <StoreInformationCard
            settings={props.settings}
            onChange={props.onChange}
          />
          <StoreBrandCard
            logo={props.logo}
            logoName={props.logoName}
            onLogoUpload={props.onLogoUpload}
            favicon={props.favicon}
            faviconName={props.faviconName}
            onFaviconUpload={props.onFaviconUpload}
          />
        </div>
        <div className="flex flex-col gap-4">
          <StoreStatusCard settings={props.settings} onChange={props.onChange} />
          <QuickActionsCard onAction={props.onQuickAction} />
        </div>
      </div>
      <StoreOverview settings={props.settings} overview={props.overview} />
    </>
  );
}
