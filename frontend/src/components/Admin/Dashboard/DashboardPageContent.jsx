import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import { useAdminDashboard } from "../../../context/AdminDashboardContext";
import DashboardWelcome from "./DashboardWelcome";
import DashboardKpis from "./DashboardKpis";
import DashboardRevenueChart from "./DashboardRevenueChart";
import DashboardSalesCategory from "./DashboardSalesCategory";
import DashboardPayments from "./DashboardPayments";
import DashboardActiveBanners from "./DashboardActiveBanners";
import DashboardLowStock from "./DashboardLowStock";
import DashboardTransactions from "./DashboardTransactions";
import DashboardRecentOrders from "./DashboardRecentOrders";
import { DashboardContentSkeleton } from "../skeletons/DashboardSkeleton";

export default function DashboardPageContent() {
  const { userName: headerUserName } = useHeaderFooter() || {};
  const {
    dateFilter,
    changeDateFilter,
    kpiItems,
    revenueChartProps,
    salesCategoryProps,
    paymentsSummaryProps,
    activeBanners,
    lowStockItems,
    recentTransactions,
    recentOrders,
    orderTotalCount,
    updateOrderStatus,
    toast,
    authError,
    loading,
    dateLoading,
  } = useAdminDashboard();

  const currentUserName = headerUserName || "Admin";

  if (loading && !authError) {
    return <DashboardContentSkeleton />;
  }

  return (
    <div className="p-[14px_10px_24px] max-w-full overflow-x-hidden min-[651px]:p-[16px_14px_28px] min-[901px]:p-[24px_28px_36px]">
      {authError && (
        <div className="mb-4 p-[10px_14px] rounded-lg bg-[#ffe8e6] border border-[#f5c2c7] text-[#b12626] text-[12.5px] font-semibold flex items-center justify-between">
          <span>{authError}</span>
        </div>
      )}

      <DashboardWelcome
        dateFilter={dateFilter}
        setDateFilter={changeDateFilter}
        userName={currentUserName}
      />

      <DashboardKpis items={kpiItems} loading={loading || dateLoading} />

      <section className="grid grid-cols-1 min-[901px]:grid-cols-2 min-[1051px]:max-[1300px]:grid-cols-[1.6fr_0.9fr] min-[1301px]:grid-cols-[minmax(0,1.45fr)_minmax(250px,1.08fr)_minmax(260px,1fr)] gap-3 mb-3">
        <DashboardRevenueChart
          {...revenueChartProps}
          currentTimeRange={dateFilter.range}
          onTimeRangeChange={(r) => changeDateFilter({ range: r })}
        />
        <DashboardSalesCategory {...salesCategoryProps} />
        <DashboardPayments {...paymentsSummaryProps} />
      </section>

      <section className="grid grid-cols-1 min-[901px]:grid-cols-2 min-[1051px]:max-[1300px]:grid-cols-[1.2fr_1fr] min-[1301px]:grid-cols-[1.35fr_1.05fr_1.05fr] gap-3 mb-3">
        <DashboardActiveBanners items={activeBanners} />
        <DashboardLowStock items={lowStockItems} />
        <DashboardTransactions items={recentTransactions} />
      </section>

      <DashboardRecentOrders
        initialOrders={recentOrders}
        totalCount={orderTotalCount}
        onStatusUpdateConfirm={updateOrderStatus}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed right-[18px] top-[80px] z-[140] min-w-[280px] max-w-[380px] flex items-start gap-2.5 p-[12px_14px] rounded-[10px] bg-white border border-[#ccebd7] shadow-[0_14px_36px_rgba(25,27,35,0.14)]"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
          >
            <span className="w-7 h-7 rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center shrink-0 font-extrabold text-sm">
              <FiCheck />
            </span>
            <div>
              <strong className="block text-[12.5px] font-extrabold text-[#191b23]">{toast.title}</strong>
              <small className="block mt-0.5 text-[#424753] text-[11px] leading-[1.4] font-medium">{toast.message}</small>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
