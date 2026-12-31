import React from "react";
import { useNavigate } from "react-router-dom";
import { FiDownload } from "react-icons/fi";
import MasterDatePicker from "../Universal/MasterDatePicker";

import AnalyticsKpis from "./AnalyticsKpis";
import RevenueOverview from "./RevenueOverview";
import SalesByCategory from "./SalesByCategory";
import TrafficOverview from "./TrafficOverview";
import TopSellingProducts from "./TopSellingProducts";
import CustomerAcquisition from "./CustomerAcquisition";
import RecentOrders from "./RecentOrders";
import AnalyticsToast from "./AnalyticsToast";

import { useAdminAnalytics } from "../../../context/AdminAnalyticsContext";

export default function AnalyticsPageContent() {
  const navigate = useNavigate();
  const {
    dateFilter,
    setDateFilter,
    loading,
    toast,
    exportReport,
    topKpis,
    secondaryKpis,
    revenueData,
    salesByCategory,
    trafficOverview,
    topProducts,
    customerAcquisition,
    customerAcquisitionBars,
    recentOrders,
  } = useAdminAnalytics();

  return (
    <div className="p-[24px_28px_36px] max-md:p-[14px_12px_28px] max-w-full box-border font-['Manrope',system-ui,sans-serif]">
      {/* Page Header */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:mb-4">
        <div>
          <h1 className="text-[30px] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#191b23]">
            Analytics Management
          </h1>
          <p className="m-[6px_0_0] text-[13.5px] max-md:text-xs text-[#424753] font-medium leading-[1.4]">
            Track your store performance, revenue breakdown, customer
            acquisition and key metrics.
          </p>
        </div>

        <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
          <MasterDatePicker value={dateFilter} onChange={setDateFilter} />
          <button
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={exportReport}
          >
            <FiDownload size={15} /> Export Report
          </button>
        </div>
      </div>

      {/* Top KPI Cards Grid using master KpiCard */}
      <AnalyticsKpis kpis={topKpis} loading={loading} />

      {/* Main Analytics Row (Revenue Line Chart + Category Donut + Traffic Donut) */}
      <section className="grid grid-cols-1 min-[769px]:grid-cols-2 min-[1421px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.05fr)] gap-3.5 max-md:gap-3 mb-6">
        <RevenueOverview
          loading={loading}
          revenueData={revenueData}
        />
        <SalesByCategory
          loading={loading}
          items={salesByCategory.items}
          centerValue={`₹${Math.round(salesByCategory.totalRevenue).toLocaleString("en-IN")}`}
          onViewAll={() => navigate("/categories")}
        />
        <TrafficOverview
          loading={loading}
          items={trafficOverview.items}
          centerValue={trafficOverview.totalSessions}
          onViewAll={() => navigate("/analytics")}
        />
      </section>

      {/* Secondary KPI Cards Grid using master KpiCard */}
      <AnalyticsKpis kpis={secondaryKpis} loading={loading} />

      {/* Bottom 3-Column Grid */}
      <section className="grid grid-cols-1 min-[769px]:grid-cols-2 min-[1421px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1.15fr)_minmax(0,1.05fr)] gap-3.5 max-md:gap-3">
        <TopSellingProducts
          loading={loading}
          topProducts={topProducts}
          onViewAll={() => navigate("/products")}
        />
        <CustomerAcquisition
          loading={loading}
          bars={customerAcquisitionBars}
          customerAcquisition={customerAcquisition}
          onViewAll={() => navigate("/customers")}
        />
        <RecentOrders
          loading={loading}
          recentOrders={recentOrders}
          onViewAll={() => navigate("/orders")}
          className="min-[769px]:max-[1420px]:col-span-2"
        />
      </section>

      {/* Toast Notification */}
      <AnalyticsToast toast={toast} />
    </div>
  );
}
