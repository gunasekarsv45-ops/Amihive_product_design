import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import { computeCustomerKpis } from "./CustomersShared";
import CustomersKpis from "./CustomersKpis";
import CustomersFilters from "./CustomersFilters";
import CustomersBulkActions from "./CustomersBulkActions";
import CustomersTable from "./CustomersTable";
import CustomersBottomCards from "./CustomersBottomCards";
import CustomerAddModal from "./CustomerAddModal";
import CustomerEditModal from "./CustomerEditModal";
import CustomerRecentSignupsModal from "./CustomerRecentSignupsModal";
import CustomerDeleteModal from "./CustomerDeleteModal";
import CustomersToast from "./CustomersToast";
import CustomersAdminSkeleton, { CustomersContentSkeleton } from "../skeletons/CustomersAdminSkeleton";
import { useAdminCustomers } from "../../../context/AdminCustomersContext";

export default function CustomersPageContent() {
  const {
    customers,
    kpis,
    recentSignups,
    modalSignups,
    locations,
    loading,
    updating,
    error,
    toast,
    showToast,
    dynamicSegmentsChartData,
    refreshData,
    addCustomer,
    updateCustomer,
    blockCustomer,
    unblockCustomer,
    deleteCustomer,
    fetchRecentSignupsModal,
  } = useAdminCustomers();

  const navigate = useNavigate();
  const [tab, setTab] = useState("All Customers");
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("All Segments");
  const [status, setStatus] = useState("All Statuses");
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [deleteCaution, setDeleteCaution] = useState(null);
  const [signupsModalOpen, setSignupsModalOpen] = useState(false);

  // Tab Badge counts
  const customerTabs = useMemo(() => [
    ["All Customers", kpis.totalCustomers ?? customers.length],
    ["New", customers.filter((c) => c.segment === "New").length],
    ["Repeat", customers.filter((c) => c.segment === "Repeat").length],
    ["VIP", customers.filter((c) => c.segment === "VIP").length],
    ["Inactive", customers.filter((c) => c.status === "Inactive").length],
  ], [kpis.totalCustomers, customers]);

  // Dynamic KPI Card tuples
  const dynamicKpis = useMemo(() => {
    return computeCustomerKpis(customers, kpis);
  }, [customers, kpis]);

  // Frontend filter matching tab, segment, status and search
  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (tab === "New" && c.segment !== "New") return false;
      if (tab === "Repeat" && c.segment !== "Repeat") return false;
      if (tab === "VIP" && c.segment !== "VIP") return false;
      if (tab === "Inactive" && c.status !== "Inactive") return false;
      if (segment !== "All Segments" && c.segment !== segment) return false;
      if (status !== "All Statuses" && c.status !== status) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.name?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.phone?.includes(q)
        );
      }
      return true;
    });
  }, [customers, tab, segment, status, search]);

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddCustomer = (payload) => {
    addCustomer(payload)
      .then(() => {
        setAddOpen(false);
      })
      .catch((err) => {
        console.error("Add customer error:", err);
      })
      .finally(() => {
        // Clean up or complete add customer
      });
  };

  const handleSaveCustomer = (updatedData, targetStatus) => {
    updateCustomer(updatedData.id, updatedData, targetStatus)
      .then((updated) => {
        if (drawer && drawer.id === updated.id) {
          setDrawer(updated);
        }
        setEditCustomer(null);
      })
      .catch((err) => {
        console.error("Save customer error:", err);
      })
      .finally(() => {
        // Clean up or complete save customer
      });
  };

  const promptDeleteCustomer = (customer) => {
    setDeleteCaution(customer);
  };

  const confirmDeleteCustomer = () => {
    if (!deleteCaution) return;
    deleteCustomer(deleteCaution.id, deleteCaution.name)
      .then(() => {
        setSelected((prev) => prev.filter((id) => id !== deleteCaution.id));
        if (drawer && drawer.id === deleteCaution.id) setDrawer(null);
      })
      .catch((err) => {
        console.error("Delete customer error:", err);
      })
      .finally(() => {
        setDeleteCaution(null);
      });
  };

  const exportCSV = () => {
    const list =
      selected.length > 0
        ? customers.filter((c) => selected.includes(c.id))
        : filtered;
    const csv = [
      ["ID", "Name", "Email", "Phone", "Segment", "Spent", "Orders", "Joined", "Status"],
    ]
      .concat(
        list.map((c) => [
          c.id,
          c.name,
          c.email,
          c.phone,
          c.segment,
          c.spent,
          c.orders,
          c.joined,
          c.status,
        ])
      )
      .map((row) =>
        row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "customers.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${list.length} customer records.`);
  };

  // Error State with Retry
  if (error) {
    return (
      <div className="p-8 max-[650px]:p-4 min-h-[60vh] grid place-items-center">
        <div className="bg-white border border-[#fed7d7] rounded-2xl p-6 text-center max-w-md shadow-md">
          <div className="w-12 h-12 rounded-full bg-[#fff5f5] text-[#e53e3e] grid place-items-center mx-auto mb-3">
            <FiAlertTriangle size={24} />
          </div>
          <h2 className="text-lg font-bold text-[#1a202c] mb-1">Failed to Load Customers</h2>
          <p className="text-xs text-[#718096] mb-4 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={refreshData}
            className="h-9 px-4 rounded-lg bg-[#0056c3] hover:bg-[#00449d] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FiRefreshCw /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-[22px_28px_36px] max-[900px]:p-[16px_14px_28px] max-[650px]:p-[14px_10px_24px] max-w-full max-[650px]:max-w-[100vw] max-[650px]:overflow-x-clip box-border">
      <div className="flex justify-between items-start gap-3.5 mb-[18px] max-[650px]:flex-col max-[650px]:items-start max-[650px]:gap-2.5 max-[650px]:mb-3.5">
        <div>
          <h1 className="text-[28px] tracking-[-0.02em] font-extrabold text-[#10172f] m-0 max-[650px]:text-[22px] leading-tight">
            Customers
          </h1>
          <p className="text-[12px] mt-1.5 max-[650px]:mt-0.5 text-[#667085] font-medium">
            Manage and understand your customer relationships.
          </p>
        </div>
        <button
          type="button"
          disabled={updating}
          className="h-[38px] px-3.5 border-0 rounded-lg bg-[#fd661d] hover:bg-[#e05512] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[12px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_4px_12px_rgba(253,102,29,0.22)] cursor-pointer transition-all duration-150 shrink-0"
          onClick={() => navigate("/customers/add")}
        >
          <FiPlus /> Add Customer
        </button>
      </div>

      <CustomersKpis kpis={dynamicKpis} loading={loading} />

      {/* Main Split Table & Side Card Container */}
      <div
        className={`grid items-start gap-4 mb-[18px] transition-[grid-template-columns] duration-250 ease-in-out w-full max-w-full min-w-0 box-border max-[650px]:overflow-hidden ${
          drawer
            ? "grid-cols-1 xl:grid-cols-[minmax(0,1.62fr)_minmax(330px,0.78fr)]"
            : "grid-cols-1"
        }`}
      >
        <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] m-0 w-full max-w-full min-w-0 box-border overflow-hidden">
          <CustomersFilters
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            segment={segment}
            setSegment={setSegment}
            status={status}
            setStatus={setStatus}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            tabs={customerTabs}
            onApplyFilters={() => showToast("Filters applied.")}
            onExport={exportCSV}
          />

          <CustomersBulkActions
            selected={selected}
            totalCount={filtered.length}
            onSelectAll={(all) =>
              setSelected(all ? filtered.map((x) => x.id) : [])
            }
            onClearSelection={() =>
              selected.length > 0 ? setSelected([]) : showToast("No customers selected.")
            }
            onExportSelected={exportCSV}
          />

          <CustomersTable
            customers={filtered}
            loading={loading}
            totalCount={filtered.length}
            selected={selected}
            activeCustomerId={drawer?.id}
            onToggleSelect={toggleSelect}
            onSelectAll={(b) => setSelected(b ? filtered.map((x) => x.id) : [])}
            onView={(c) => setDrawer((curr) => (curr?.id === c.id ? null : c))}
            onEdit={(c) => navigate(`/customers/edit/${c.id}`, { state: { customer: c } })}
            onDelete={promptDeleteCustomer}
          />
        </section>

        <AnimatePresence>
          {drawer && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <IntegrationDetailsDrawer
                item={drawer}
                title="Customer Details"
                editLabel="Edit Configuration"
                onClose={() => setDrawer(null)}
                onEdit={(c) => {
                  const target = c || drawer;
                  setDrawer(null);
                  navigate(`/customers/edit/${target.id}`, { state: { customer: target } });
                }}
                onToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom 3 Cards Row below Table */}
      <CustomersBottomCards
        customers={customers}
        loading={loading}
        segmentsData={dynamicSegmentsChartData}
        totalCustomers={kpis.totalCustomers}
        recentSignups={recentSignups}
        locations={locations}
        onOpenSignupsModal={() => setSignupsModalOpen(true)}
      />

      {/* Add Customer Modal */}
      <AnimatePresence>
        {addOpen && (
          <CustomerAddModal
            loading={updating}
            onClose={() => setAddOpen(false)}
            onAdd={handleAddCustomer}
          />
        )}
      </AnimatePresence>

      {/* Edit Customer Configuration Modal */}
      <AnimatePresence>
        {editCustomer && (
          <CustomerEditModal
            customer={editCustomer}
            onClose={() => setEditCustomer(null)}
            onSave={handleSaveCustomer}
          />
        )}
      </AnimatePresence>

      {/* Recent Signups Popup Modal */}
      <AnimatePresence>
        {signupsModalOpen && (
          <CustomerRecentSignupsModal
            onClose={() => setSignupsModalOpen(false)}
            signups={modalSignups.length > 0 ? modalSignups : recentSignups}
            onLoadMore={fetchRecentSignupsModal}
            toast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Delete Caution Confirmation Modal */}
      <AnimatePresence>
        {deleteCaution && (
          <CustomerDeleteModal
            customer={deleteCaution}
            onClose={() => setDeleteCaution(null)}
            onConfirm={confirmDeleteCustomer}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <CustomersToast message={toast} />
    </div>
  );
}
