import React from "react";
import CustomerQueriesHeader from "./CustomerQueriesHeader";
import CustomerQueriesKpis from "./CustomerQueriesKpis";
import CustomerQueriesFilterBar from "./CustomerQueriesFilterBar";
import CustomerQueriesBulkActions from "./CustomerQueriesBulkActions";
import CustomerQueriesTable from "./CustomerQueriesTable";
import CustomerQueriesAnalytics from "./CustomerQueriesAnalytics";
import CustomerQueryDetailModal from "./CustomerQueryDetailModal";
import CreateQueryModal from "./CreateQueryModal";

export default function CustomerQueriesPageContent() {
  return (
    <div className="w-full flex-1 p-6 max-md:p-3.5 max-w-[1600px] mx-auto font-['Manrope',system-ui,sans-serif] animate-fade-in">
      <CustomerQueriesHeader />
      <CustomerQueriesKpis />
      <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-visible mb-6">
        <CustomerQueriesFilterBar />
        <CustomerQueriesBulkActions />
        <CustomerQueriesTable />
      </section>
      <CustomerQueriesAnalytics />
      <CustomerQueryDetailModal />
      <CreateQueryModal />
    </div>
  );
}
