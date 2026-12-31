
import React from "react";
import { AnalyticsPageContent } from "../../../components/Admin/Analytics";
import { AdminAnalyticsProvider } from "../../../context/AdminAnalyticsContext";

export default function AnalyticsManagement() {
  return (
    <AdminAnalyticsProvider>
      <div
        className="
          analytics-scope
          w-full min-w-0 max-w-[100vw]
          bg-[#faf8ff] text-[#10172f]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        <AnalyticsPageContent />
      </div>
    </AdminAnalyticsProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Analytics";
export { AdminAnalyticsProvider, useAdminAnalytics } from "../../../context/AdminAnalyticsContext";
