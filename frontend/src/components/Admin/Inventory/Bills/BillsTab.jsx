import React, { useState, useMemo, useEffect } from "react";
import {
  FiSearch,
  FiUpload,
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiDollarSign,
} from "react-icons/fi";
import { useAdminInventory } from "../../../../context/AdminInventoryContext";
import { adminBillService } from "../../../../services/Admin/adminBillService";
import BillTable from "./BillTable";
import BillInvoiceDrawer from "./BillInvoiceDrawer";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import KpiCard from "../../Universal/KpiCard";

const BILL_SUB_TABS = ["All Bills", "Pending", "Completed", "Overdue"];

const isPaidStatus = (status) => String(status || "").toUpperCase() === "PAID";

export default function BillsTab() {
  const { bills, loadingBills, fetchBills, showToast } = useAdminInventory();

  const [activeSubTab, setActiveSubTab] = useState("All Bills");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [vendorFilter, setVendorFilter] = useState("All Vendors");
  const [selected, setSelected] = useState([]);
  const [drawerBill, setDrawerBill] = useState(null);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  // Keep drawer synchronized if list updates
  useEffect(() => {
    if (drawerBill) {
      const fresh = bills.find((b) => b.id === drawerBill.id);
      if (fresh) setDrawerBill(fresh);
    }
  }, [bills, drawerBill]);

  const dynamicVendors = useMemo(() => {
    const names = new Set(
      bills.map((b) => b.vendorName || b.vendor?.name).filter(Boolean)
    );
    return ["All Vendors", ...Array.from(names)];
  }, [bills]);

  // Manual payment status change: Pending (UNPAID) <-> Completed (PAID)
  const handleStatusChange = async (bill, newStatus) => {
    try {
      await adminBillService.updatePaymentStatus(bill.id, newStatus);
      await fetchBills();
      showToast(
        `${bill.billNumber || `BILL-${bill.id}`} marked as ${
          newStatus === "PAID" ? "Completed" : "Pending"
        }.`
      );
    } catch (err) {
      showToast(err?.message || "Could not update the payment status.");
    }
  };

  // Financial KPIs
  const totalBills = bills.length;
  const pendingCount = bills.filter((b) => !isPaidStatus(b.paymentStatus)).length;
  const completedCount = bills.filter((b) => isPaidStatus(b.paymentStatus)).length;
  const overdueCount = bills.filter(
    (b) =>
      !isPaidStatus(b.paymentStatus) &&
      b.dueDate &&
      new Date(b.dueDate).getTime() < new Date().getTime()
  ).length;

  const totalDueAmount = bills
    .filter((b) => !isPaidStatus(b.paymentStatus))
    .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

  const counts = {
    "All Bills": totalBills,
    Pending: pendingCount,
    Completed: completedCount,
    Overdue: overdueCount,
  };

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const q = search.trim().toLowerCase();
      const bNum = b.billNumber || `BILL-${b.id}`;
      const vName = b.vendorName || b.vendor?.name || "";
      const poRef =
        b.poNumber || (b.purchaseOrderId ? `PO-${b.purchaseOrderId}` : "");

      const matchesSearch =
        !q ||
        bNum.toLowerCase().includes(q) ||
        vName.toLowerCase().includes(q) ||
        poRef.toLowerCase().includes(q);

      const isPaid = isPaidStatus(b.paymentStatus);
      const isOverdue =
        !isPaid &&
        b.dueDate &&
        new Date(b.dueDate).getTime() < new Date().getTime();

      const matchesSubTab =
        activeSubTab === "All Bills"
          ? true
          : activeSubTab === "Completed"
          ? isPaid
          : activeSubTab === "Overdue"
          ? isOverdue
          : !isPaid;

      const matchesStatus =
        statusFilter === "All Status"
          ? true
          : statusFilter === "COMPLETED"
          ? isPaid
          : statusFilter === "OVERDUE"
          ? isOverdue
          : statusFilter === "PENDING"
          ? !isPaid
          : true;

      const matchesVendor =
        vendorFilter === "All Vendors" || vName === vendorFilter;

      return matchesSearch && matchesSubTab && matchesStatus && matchesVendor;
    });
  }, [bills, search, activeSubTab, statusFilter, vendorFilter]);

  const handleSubTabChange = (tabName) => {
    setActiveSubTab(tabName);
    if (tabName === "Completed") setStatusFilter("COMPLETED");
    else if (tabName === "Overdue") setStatusFilter("OVERDUE");
    else if (tabName === "Pending") setStatusFilter("PENDING");
    else setStatusFilter("All Status");
  };

  // CSV Export (Full filtered list or selected view only)
  const exportCsv = (onlySelected = false) => {
    if (onlySelected && selected.length === 0) {
      showToast("Please select bills first to export.");
      return;
    }
    const exportItems = onlySelected
      ? bills.filter((x) => selected.includes(x.id))
      : filteredBills;

    if (exportItems.length === 0) {
      showToast("No bills available to export.");
      return;
    }

    const rows = [
      [
        "Bill Number",
        "PO Reference",
        "Vendor",
        "Bill Date",
        "Due Date",
        "Total Amount",
        "Payment Status",
      ],
      ...exportItems.map((b) => [
        b.billNumber || `BILL-${b.id}`,
        b.poNumber || (b.purchaseOrderId ? `PO-${b.purchaseOrderId}` : "DIRECT"),
        b.vendorName || b.vendor?.name || `Vendor #${b.vendorId}`,
        b.billDate || b.createdAt || "—",
        b.dueDate || "—",
        b.totalAmount || 0,
        isPaidStatus(b.paymentStatus) ? "Completed" : "Pending",
      ]),
    ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bills_${onlySelected ? "selected" : "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportItems.length} bill(s) successfully.`);
  };

  const bulkOptions = [
    {
      label:
        selected.length > 0
          ? `Export selected CSV (${selected.length})`
          : "Export selected CSV",
      action: () => exportCsv(true),
    },
    {
      label: "Clear selection",
      action: () => setSelected([]),
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI Cards for Bills */}
      <section className="grid grid-cols-4 gap-3.5 max-[960px]:grid-cols-2 max-[600px]:grid-cols-1">
        <KpiCard
          loading={loadingBills}
          onClick={() => handleSubTabChange("All Bills")}
          item={[
            "Total Auto-Bills",
            totalBills.toLocaleString("en-IN"),
            null,
            totalBills === 1
              ? "1 procurement bill"
              : `${totalBills} procurement bills`,
            "trust",
            FiFileText,
          ]}
        />
        <KpiCard
          loading={loadingBills}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Pending" ? "All Bills" : "Pending")
          }
          item={[
            "Pending Payments",
            pendingCount.toLocaleString("en-IN"),
            null,
            pendingCount > 0 ? "Awaiting payment" : "No pending bills",
            "warning",
            FiClock,
          ]}
        />
        <KpiCard
          loading={loadingBills}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Pending" ? "All Bills" : "Pending")
          }
          item={[
            "Total Outstanding Due",
            `₹${totalDueAmount.toLocaleString("en-IN", { minimumFractionDigits: 0 })}`,
            null,
            pendingCount > 0
              ? `Across ${pendingCount} pending bill${pendingCount > 1 ? "s" : ""}`
              : "No dues outstanding",
            "trust",
            FiDollarSign,
          ]}
        />
        <KpiCard
          loading={loadingBills}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Completed" ? "All Bills" : "Completed")
          }
          item={[
            "Completed Payments",
            completedCount.toLocaleString("en-IN"),
            null,
            completedCount > 0
              ? `${completedCount} completed bills`
              : "No completed bills",
            "success",
            FiCheckCircle,
          ]}
        />
      </section>

      {/* Unified Table Container Card */}
      <section className="bg-white border border-[#c2c6d5] rounded-[10px] shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
        {/* Sub-Tabs Bar */}
        <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5">
          {BILL_SUB_TABS.map((tabName) => {
            const isActive = activeSubTab === tabName;
            const count = counts[tabName] ?? 0;
            return (
              <button
                key={tabName}
                type="button"
                className={`h-[46px] border-0 bg-transparent px-3.5 text-xs font-extrabold whitespace-nowrap relative cursor-pointer transition-colors duration-150 max-md:px-2.5 max-md:text-[11.5px] ${
                  isActive
                    ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                    : "text-[#424753] hover:text-[#0056c3]"
                }`}
                onClick={() => handleSubTabChange(tabName)}
              >
                {tabName}
                <b
                  className={`ml-1.5 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center leading-none transition-colors ${
                    isActive ? "bg-[#e7efff] text-[#0056c3]" : "bg-[#ededf8] text-[#424753]"
                  }`}
                >
                  {typeof count === "number" ? count.toLocaleString("en-IN") : count}
                </b>
              </button>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3.5 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full">
          <label className="flex-1 min-w-[240px] h-[38px] border border-[#c2c6d5] rounded-lg flex items-center gap-2 px-3 bg-white text-[#424753] max-md:col-span-2 max-md:w-full max-md:min-w-0">
            <FiSearch className="text-[#64748b] shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bills by bill number, PO, vendor..."
              className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
            />
          </label>
          <div className="max-md:w-full">
            <MasterDropdown
              options={["All Status", "PENDING", "COMPLETED", "OVERDUE"]}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                if (val === "COMPLETED") setActiveSubTab("Completed");
                else if (val === "OVERDUE") setActiveSubTab("Overdue");
                else if (val === "PENDING") setActiveSubTab("Pending");
                else setActiveSubTab("All Bills");
              }}
            />
          </div>
          <div className="max-md:w-full">
            <MasterDropdown
              options={dynamicVendors}
              value={vendorFilter}
              onChange={setVendorFilter}
            />
          </div>
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={() => exportCsv(false)}
            title="Export bills CSV"
          >
            <FiUpload /> Export
          </button>
        </div>

        {/* Bulk Actions Bar */}
        <div className="py-2.5 px-3.5 bg-white border-b border-[#ededf8] flex items-center gap-2.5 text-xs flex-wrap relative z-20 max-md:p-2 max-md:px-3 max-md:text-[11px] max-md:gap-2">
          <AnimatedCheckbox
            checked={
              filteredBills.length > 0 && selected.length === filteredBills.length
            }
            onChange={(e) =>
              setSelected(e.target.checked ? filteredBills.map((x) => x.id) : [])
            }
          />
          <strong className="text-xs font-extrabold text-[#191b23]">
            {selected.length} selected
          </strong>
          <span className="text-[11px] text-[#424753] font-medium">
            Select all {filteredBills.length} on this page
          </span>
          <div className="ml-auto max-md:hidden" />
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer px-2 h-[34px] inline-flex items-center whitespace-nowrap hover:text-[#003882] hover:underline transition-colors"
            onClick={() =>
              selected.length > 0
                ? setSelected([])
                : showToast("No bills are currently selected.")
            }
          >
            Clear selection
          </button>
          <div className="max-md:ml-auto">
            <MasterDropdown
              staticLabel={
                selected.length > 0
                  ? `Bulk Actions (${selected.length})`
                  : "Bulk Actions"
              }
              rightAlign
              options={bulkOptions}
            />
          </div>
        </div>

        {/* Bills Table */}
        <BillTable
          bills={filteredBills}
          loading={loadingBills}
          selected={selected}
          allSelected={
            filteredBills.length > 0 && selected.length === filteredBills.length
          }
          onToggleSelectAll={(checked) =>
            setSelected(checked ? filteredBills.map((x) => x.id) : [])
          }
          onToggle={(id) =>
            setSelected((s) =>
              s.includes(id) ? s.filter((v) => v !== id) : [...s, id]
            )
          }
          onViewInvoice={(bill) => setDrawerBill(bill)}
          onChangeStatus={handleStatusChange}
          totalCount={filteredBills.length}
        />
      </section>

      {/* Bill Invoice Drawer */}
      {drawerBill && (
        <BillInvoiceDrawer
          bill={drawerBill}
          onClose={() => setDrawerBill(null)}
          onMailed={() => fetchBills()}
          onChangeStatus={handleStatusChange}
        />
      )}
    </div>
  );
}