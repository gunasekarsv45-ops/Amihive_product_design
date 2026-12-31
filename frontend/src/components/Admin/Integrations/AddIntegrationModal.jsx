import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiPlus, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { FormField } from "./IntegrationsShared";

export default function AddIntegrationModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "",
    subtitle: "",
    category: "E-commerce",
    webhook: "",
    frequency: "Every 30 minutes",
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    onAdd({
      name: form.name.trim(),
      category: form.category,
      description: form.subtitle ? `${form.subtitle.trim()} integration` : `Integration for ${form.name.trim()}`,
      webhookUrl: form.webhook || "",
      syncFrequency: form.frequency,
      status: "INACTIVE",
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-[110] p-4 max-md:p-2.5 flex items-center justify-center bg-[rgba(14,22,43,0.43)] backdrop-blur-[2px] overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(590px,100%)] my-auto p-[22px] max-md:p-4 rounded-[14px] max-md:rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] overflow-visible"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <div className="pb-3.5 border-b border-[#edf0f6] flex items-center justify-between">
          <h2 className="m-0 text-lg font-extrabold text-[#10172f]">Add Integration</h2>
          <button
            className="w-7 h-7 rounded-md border-0 bg-transparent text-[#667085] hover:bg-[#f1f4f9] hover:text-[#10172f] grid place-items-center cursor-pointer transition-colors"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>
        <p className="my-3 text-[#536078] text-xs leading-[1.6]">
          Add a new service connection. The integration is created as inactive until its
          credentials are tested successfully.
        </p>

        <div className="grid grid-cols-2 max-md:grid-cols-1 gap-3.5 max-md:gap-2.5 mt-4">
          <FormField label="Integration Name">
            <input
              className="w-full h-10 px-3 border border-[#dfe4ef] rounded-lg bg-white outline-none text-xs text-[#10172f] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="e.g. Klaviyo"
              required
            />
          </FormField>
          <FormField label="Category">
            <MasterDropdown
              value={form.category}
              onChange={(val) => update("category", val)}
              options={[
                { value: "E-commerce", label: "E-commerce" },
                { value: "Payments", label: "Payments" },
                { value: "Shipping", label: "Shipping" },
                { value: "Marketing", label: "Marketing" },
                { value: "Analytics", label: "Analytics" },
                { value: "Communication", label: "Communication" },
                { value: "Advertising", label: "Advertising" },
              ]}
            />
          </FormField>
          <FormField label="Service Type">
            <input
              className="w-full h-10 px-3 border border-[#dfe4ef] rounded-lg bg-white outline-none text-xs text-[#10172f] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
              value={form.subtitle}
              onChange={(event) => update("subtitle", event.target.value)}
              placeholder="e.g. Email Marketing"
            />
          </FormField>
          <FormField label="Sync Frequency">
            <MasterDropdown
              value={form.frequency}
              onChange={(val) => update("frequency", val)}
              options={[
                { value: "Every 15 minutes", label: "Every 15 minutes" },
                { value: "Every 30 minutes", label: "Every 30 minutes" },
                { value: "Every hour", label: "Every hour" },
                { value: "Every 2 hours", label: "Every 2 hours" },
                { value: "Manual", label: "Manual" },
              ]}
            />
          </FormField>
          <FormField label="Webhook URL" full>
            <input
              className="w-full h-10 px-3 border border-[#dfe4ef] rounded-lg bg-white outline-none text-xs text-[#10172f] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
              value={form.webhook}
              onChange={(event) => update("webhook", event.target.value)}
              placeholder="https://api.amihive.com/webhooks/..."
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-2.5 mt-[18px] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border border-[#dfe4ef] bg-white text-[#10172f] hover:bg-[#f8f9fe] hover:border-[#c2c6d5] transition-all cursor-pointer max-md:w-full"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.28)] hover:bg-[#e55610] transition-all cursor-pointer max-md:w-full"
            type="submit"
          >
            <FiPlus /> Add Integration
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
