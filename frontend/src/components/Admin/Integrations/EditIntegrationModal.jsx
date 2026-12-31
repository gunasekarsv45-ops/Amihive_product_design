import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiSettings, FiX } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { FormField } from "./IntegrationsShared";

export default function EditIntegrationModal({ integration, onClose, onSave }) {
  const [form, setForm] = useState({
    webhook: integration.webhook || integration.webhookUrl || "",
    frequency: integration.frequency || integration.syncFrequency || "Every 30 minutes",
    status: integration.status || "Inactive",
  });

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
        onSubmit={(event) => {
          event.preventDefault();
          onSave({ ...integration, ...form });
        }}
      >
        <div className="pb-3.5 border-b border-[#edf0f6] flex items-center justify-between">
          <h2 className="m-0 text-lg font-extrabold text-[#10172f]">Edit {integration.name}</h2>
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

        <div className="grid grid-cols-2 max-md:grid-cols-1 gap-3.5 max-md:gap-2.5 mt-4">
          <FormField label="Webhook URL" full>
            <input
              className="w-full h-10 px-3 border border-[#dfe4ef] rounded-lg bg-white outline-none text-xs text-[#10172f] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
              value={form.webhook}
              onChange={(event) =>
                setForm((current) => ({ ...current, webhook: event.target.value }))
              }
            />
          </FormField>
          <FormField label="Sync Frequency">
            <MasterDropdown
              value={form.frequency}
              onChange={(val) => setForm((current) => ({ ...current, frequency: val }))}
              options={[
                { value: "Every 15 minutes", label: "Every 15 minutes" },
                { value: "Every 30 minutes", label: "Every 30 minutes" },
                { value: "Every hour", label: "Every hour" },
                { value: "Every 2 hours", label: "Every 2 hours" },
                { value: "Every 4 hours", label: "Every 4 hours" },
                { value: "Manual", label: "Manual" },
                { value: "Real time", label: "Real time" },
              ]}
            />
          </FormField>
          <FormField label="Status">
            <MasterDropdown
              value={form.status}
              onChange={(val) => setForm((current) => ({ ...current, status: val }))}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
                { value: "Failed", label: "Failed" },
              ]}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-[18px]">
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border border-[#dfe4ef] bg-white text-[#10172f] hover:bg-[#f8f9fe] hover:border-[#c2c6d5] transition-all cursor-pointer w-full"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.28)] hover:bg-[#e55610] transition-all cursor-pointer w-full"
            type="submit"
          >
            <FiSettings /> Save Configuration
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
