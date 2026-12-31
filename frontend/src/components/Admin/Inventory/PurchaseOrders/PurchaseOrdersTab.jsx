import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiPlus,
  FiUpload,
  FiFileText,
  FiSend,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";
import { useAdminInventory } from "../../../../context/AdminInventoryContext";
import POTable from "./POTable";
import POCreateModal from "./POCreateModal";
import POReceiveModal from "./POReceiveModal";
import PODrawer from "./PODrawer";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import KpiCard from "../../Universal/KpiCard";

const PO_STATUS_OPTIONS = [
  "All Status",
  "DRAFT",
  "SENT",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CANCELLED",
];

const PO_SUB_TABS = [
  "All Orders",
  "Draft",
  "Sent",
  "Partially Received",
  "Received",
  "Cancelled",
];

export default function PurchaseOrdersTab() {
  const navigate = useNavigate();
  const {
    purchaseOrders,
    loadingPOs,
    fetchPurchaseOrders,
    createPurchaseOrderWorkflow,
    sendPOMail,
    receivePOGoods,
    vendors,
    fetchVendors,
    inventory: products,
    showToast,
  } = useAdminInventory();

  const [activeSubTab, setActiveSubTab] = useState("All Orders");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [vendorFilter, setVendorFilter] = useState("All Vendors");
  const [selected, setSelected] = useState([]);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [receiveModalPO, setReceiveModalPO] = useState(null);
  const [drawerPO, setDrawerPO] = useState(null);

  useEffect(() => {
    fetchPurchaseOrders();
    if (vendors.length === 0) fetchVendors();
  }, [fetchPurchaseOrders, fetchVendors, vendors.length]);

  // Keep drawer synchronized if list updates
  useEffect(() => {
    if (drawerPO) {
      const fresh = purchaseOrders.find((p) => p.id === drawerPO.id);
      if (fresh) setDrawerPO(fresh);
    }
  }, [purchaseOrders, drawerPO]);

  const dynamicVendors = useMemo(() => {
    const names = new Set(
      purchaseOrders.map((p) => p.vendorName || p.vendor?.name).filter(Boolean)
    );
    return ["All Vendors", ...Array.from(names)];
  }, [purchaseOrders]);

  // Tab badge counts
  const counts = {
    "All Orders": purchaseOrders.length,
    Draft: purchaseOrders.filter((p) => String(p.status || "").toUpperCase() === "DRAFT").length,
    Sent: purchaseOrders.filter((p) => String(p.status || "").toUpperCase() === "SENT").length,
    "Partially Received": purchaseOrders.filter(
      (p) => String(p.status || "").toUpperCase() === "PARTIALLY_RECEIVED"
    ).length,
    Received: purchaseOrders.filter((p) => String(p.status || "").toUpperCase() === "RECEIVED").length,
    Cancelled: purchaseOrders.filter((p) => String(p.status || "").toUpperCase() === "CANCELLED").length,
  };

  const filteredPOs = useMemo(() => {
    return purchaseOrders.filter((po) => {
      const q = search.trim().toLowerCase();
      const vName = po.vendorName || po.vendor?.name || "";
      const poNum = po.poNumber || `PO-${po.id}`;
      const poStatus = String(po.status || "").toUpperCase();

      const matchesSearch =
        !q ||
        poNum.toLowerCase().includes(q) ||
        vName.toLowerCase().includes(q);

      const matchesSubTab =
        activeSubTab === "All Orders"
          ? true
          : activeSubTab === "Draft"
          ? poStatus === "DRAFT"
          : activeSubTab === "Sent"
          ? poStatus === "SENT"
          : activeSubTab === "Partially Received"
          ? poStatus === "PARTIALLY_RECEIVED"
          : activeSubTab === "Received"
          ? poStatus === "RECEIVED"
          : poStatus === "CANCELLED";

      const matchesStatus =
        statusFilter === "All Status" || poStatus === String(statusFilter).toUpperCase();

      const matchesVendor =
        vendorFilter === "All Vendors" || vName === vendorFilter;

      return matchesSearch && matchesSubTab && matchesStatus && matchesVendor;
    });
  }, [purchaseOrders, search, activeSubTab, statusFilter, vendorFilter]);

  const handleSubTabChange = (tabName) => {
    setActiveSubTab(tabName);
    if (tabName === "Draft") setStatusFilter("DRAFT");
    else if (tabName === "Sent") setStatusFilter("SENT");
    else if (tabName === "Partially Received")
      setStatusFilter("PARTIALLY_RECEIVED");
    else if (tabName === "Received") setStatusFilter("RECEIVED");
    else if (tabName === "Cancelled") setStatusFilter("CANCELLED");
    else setStatusFilter("All Status");
  };

  // KPI counters
  const totalPOs = purchaseOrders.length;
  const sentCount = purchaseOrders.filter((p) => p.status === "SENT").length;
  const partialCount = purchaseOrders.filter(
    (p) => p.status === "PARTIALLY_RECEIVED"
  ).length;
  const receivedCount = purchaseOrders.filter(
    (p) => p.status === "RECEIVED"
  ).length;

  // CSV Export (Full filtered list or selected view only)
  const exportCsv = (onlySelected = false) => {
    if (onlySelected && selected.length === 0) {
      showToast("Please select purchase orders first to export.");
      return;
    }
    const exportItems = onlySelected
      ? purchaseOrders.filter((x) => selected.includes(x.id))
      : filteredPOs;

    if (exportItems.length === 0) {
      showToast("No purchase orders available to export.");
      return;
    }

    const rows = [
      [
        "PO Number",
        "Vendor",
        "Order Date",
        "Total Amount",
        "Mail Status",
        "Status",
      ],
      ...exportItems.map((po) => [
        po.poNumber || `PO-${po.id}`,
        po.vendorName || po.vendor?.name || `Vendor #${po.vendorId}`,
        po.orderDate || po.createdAt || "—",
        po.totalAmount || 0,
        po.mailSent ? "Sent" : "Not Sent",
        po.status || "DRAFT",
      ]),
    ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `purchase_orders_${onlySelected ? "selected" : "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportItems.length} purchase order(s) successfully.`);
  };

  const handleBulkSendMail = () => {
    if (selected.length === 0) {
      showToast("Please select purchase orders first.");
      return;
    }
    Promise.all(selected.map((id) => sendPOMail(id).catch(() => null)))
      .then(() => {
        showToast(`Sent email for selected purchase orders.`);
        setSelected([]);
      })
      .catch((err) => {
        showToast(err?.message || "Bulk mail dispatch failed.");
      });
  };

  const bulkOptions = [
    {
      label:
        selected.length > 0
          ? `Send Email to selected (${selected.length})`
          : "Send Email to selected",
      action: handleBulkSendMail,
    },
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
      {/* KPI Cards for Purchase Orders */}
      <section className="grid grid-cols-4 gap-3.5 max-[960px]:grid-cols-2 max-[600px]:grid-cols-1">
        <KpiCard
          loading={loadingPOs}
          onClick={() => handleSubTabChange("All Orders")}
          item={[
            "Total POs",
            totalPOs.toLocaleString("en-IN"),
            null,
            totalPOs === 1 ? "1 purchase order" : `${totalPOs} purchase orders`,
            "trust",
            FiFileText,
          ]}
        />
        <KpiCard
          loading={loadingPOs}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Sent" ? "All Orders" : "Sent")
          }
          item={[
            "Sent / In Transit",
            sentCount.toLocaleString("en-IN"),
            null,
            sentCount > 0 ? `${sentCount} orders in transit` : "None in transit",
            "blue",
            FiSend,
          ]}
        />
        <KpiCard
          loading={loadingPOs}
          onClick={() =>
            handleSubTabChange(
              activeSubTab === "Partially Received"
                ? "All Orders"
                : "Partially Received"
            )
          }
          item={[
            "Partially Received",
            partialCount.toLocaleString("en-IN"),
            null,
            partialCount > 0
              ? "Awaiting remaining stock"
              : "No partial shipments",
            "warning",
            FiClock,
          ]}
        />
        <KpiCard
          loading={loadingPOs}
          onClick={() =>
            handleSubTabChange(
              activeSubTab === "Received" ? "All Orders" : "Received"
            )
          }
          item={[
            "Fully Received",
            receivedCount.toLocaleString("en-IN"),
            null,
            receivedCount > 0 ? `${receivedCount} fulfilled` : "None fulfilled yet",
            "success",
            FiCheckCircle,
          ]}
        />
      </section>

      {/* Unified Table Container Card */}
      <section className="bg-white border border-[#c2c6d5] rounded-[10px] shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
        {/* Sub-Tabs Bar */}
        <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5">
          {PO_SUB_TABS.map((tabName) => {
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
              placeholder="Search POs by PO number, vendor..."
              className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
            />
          </label>
          <div className="max-md:w-full">
            <MasterDropdown
              options={PO_STATUS_OPTIONS}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                if (val === "DRAFT") setActiveSubTab("Draft");
                else if (val === "SENT") setActiveSubTab("Sent");
                else if (val === "PARTIALLY_RECEIVED")
                  setActiveSubTab("Partially Received");
                else if (val === "RECEIVED") setActiveSubTab("Received");
                else if (val === "CANCELLED") setActiveSubTab("Cancelled");
                else setActiveSubTab("All Orders");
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
            title="Export POs CSV"
          >
            <FiUpload /> Export
          </button>
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#fd661d] bg-[#fd661d] text-white hover:bg-[#e25510] shadow-[0_2px_6px_rgba(253,102,29,0.25)] transition-colors whitespace-nowrap shrink-0"
            onClick={() => navigate("/inventory/create-po")}
          >
            <FiPlus size={16} /> Create Purchase Order
          </button>
        </div>

        {/* Bulk Actions Bar */}
        <div className="py-2.5 px-3.5 bg-white border-b border-[#ededf8] flex items-center gap-2.5 text-xs flex-wrap relative z-20 max-md:p-2 max-md:px-3 max-md:text-[11px] max-md:gap-2">
          <AnimatedCheckbox
            checked={
              filteredPOs.length > 0 && selected.length === filteredPOs.length
            }
            onChange={(e) =>
              setSelected(e.target.checked ? filteredPOs.map((x) => x.id) : [])
            }
          />
          <strong className="text-xs font-extrabold text-[#191b23]">
            {selected.length} selected
          </strong>
          <span className="text-[11px] text-[#424753] font-medium">
            Select all {filteredPOs.length} on this page
          </span>
          <div className="ml-auto max-md:hidden" />
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer px-2 h-[34px] inline-flex items-center whitespace-nowrap hover:text-[#003882] hover:underline transition-colors"
            onClick={() =>
              selected.length > 0
                ? setSelected([])
                : showToast("No purchase orders are currently selected.")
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

        {/* Purchase Orders Table */}
        <POTable
          purchaseOrders={filteredPOs}
          loading={loadingPOs}
          selected={selected}
          allSelected={
            filteredPOs.length > 0 && selected.length === filteredPOs.length
          }
          onToggleSelectAll={(checked) =>
            setSelected(checked ? filteredPOs.map((x) => x.id) : [])
          }
          onToggle={(id) =>
            setSelected((s) =>
              s.includes(id) ? s.filter((v) => v !== id) : [...s, id]
            )
          }
          onViewDetails={(po) => setDrawerPO(po)}
          onSendMail={(id) => sendPOMail(id)}
          onReceive={(po) => setReceiveModalPO(po)}
          totalCount={filteredPOs.length}
        />
      </section>

      {/* Create PO Modal */}
      {createModalOpen && (
        <POCreateModal
          vendors={vendors}
          products={products}
          onClose={() => setCreateModalOpen(false)}
          onCreate={createPurchaseOrderWorkflow}
        />
      )}

      {/* Receive Goods Modal */}
      {receiveModalPO && (
        <POReceiveModal
          po={receiveModalPO}
          onClose={() => setReceiveModalPO(null)}
          onReceive={receivePOGoods}
        />
      )}

      {/* PO Detail Drawer */}
      {drawerPO && (
        <PODrawer
          po={drawerPO}
          onClose={() => setDrawerPO(null)}
          onSendMail={(id) => sendPOMail(id)}
          onReceive={(po) => setReceiveModalPO(po)}
        />
      )}
    </div>
  );
}
