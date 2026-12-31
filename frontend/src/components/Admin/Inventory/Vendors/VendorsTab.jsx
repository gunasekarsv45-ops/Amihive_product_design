import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiPlus,
  FiUpload,
  FiUsers,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import { useAdminInventory } from "../../../../context/AdminInventoryContext";
import VendorTable from "./VendorTable";
import VendorModal from "./VendorModal";
import VendorDrawer from "./VendorDrawer";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import KpiCard from "../../Universal/KpiCard";

export default function VendorsTab() {
  const navigate = useNavigate();
  const {
    vendors,
    loadingVendors,
    fetchVendors,
    createVendor,
    updateVendor,
    updateVendorStatus,
    deleteVendor,
    showToast,
  } = useAdminInventory();

  const [activeSubTab, setActiveSubTab] = useState("All Vendors");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [termsFilter, setTermsFilter] = useState("All Payment Terms");
  const [selected, setSelected] = useState([]);
  const [modalVendor, setModalVendor] = useState(null); // null = closed, {} = add, {id} = edit
  const [drawerVendor, setDrawerVendor] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // Keep drawer synchronized if vendor list updates
  useEffect(() => {
    if (drawerVendor) {
      const fresh = vendors.find((v) => v.id === drawerVendor.id);
      if (fresh) setDrawerVendor(fresh);
    }
  }, [vendors, drawerVendor]);

  const dynamicPaymentTerms = useMemo(() => {
    const set = new Set(
      vendors
        .map((v) => (v.paymentTerms ? v.paymentTerms.replace("_", " ") : "NET 30"))
        .filter(Boolean)
    );
    return ["All Payment Terms", ...Array.from(set)];
  }, [vendors]);

  const activeCount = useMemo(
    () => vendors.filter((v) => String(v.status || "ACTIVE").toUpperCase() === "ACTIVE").length,
    [vendors]
  );
  const inactiveCount = useMemo(
    () => vendors.filter((v) => String(v.status || "").toUpperCase() === "INACTIVE").length,
    [vendors]
  );

  const counts = {
    "All Vendors": vendors.length,
    Active: activeCount,
    Inactive: inactiveCount,
  };

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const q = search.trim().toLowerCase();
      const vStatus = String(v.status || "ACTIVE").toUpperCase();
      const matchesSearch =
        !q ||
        [v.name, v.vendorCode, v.contactPerson, v.email, v.phone, v.city, v.state].some(
          (field) => field && String(field).toLowerCase().includes(q)
        );

      const matchesSubTab =
        activeSubTab === "All Vendors"
          ? true
          : activeSubTab === "Active"
          ? vStatus === "ACTIVE"
          : vStatus === "INACTIVE";

      const matchesStatus =
        statusFilter === "All Status" || vStatus === String(statusFilter).toUpperCase();

      const vTerms = String(v.paymentTerms || "NET 30").replace("_", " ").toUpperCase();
      const selectedTerms = String(termsFilter).toUpperCase();
      const matchesTerms =
        termsFilter === "All Payment Terms" || vTerms === selectedTerms;

      return matchesSearch && matchesSubTab && matchesStatus && matchesTerms;
    });
  }, [vendors, search, activeSubTab, statusFilter, termsFilter]);

  const handleSubTabChange = (tabName) => {
    setActiveSubTab(tabName);
    if (tabName === "Active") setStatusFilter("ACTIVE");
    else if (tabName === "Inactive") setStatusFilter("INACTIVE");
    else setStatusFilter("All Status");
  };

  const handleSaveVendor = (formData) => {
    if (modalVendor?.id) {
      return updateVendor(modalVendor.id, formData);
    } else {
      return createVendor(formData);
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteConfirm) return;
    if (Array.isArray(deleteConfirm)) {
      Promise.all(deleteConfirm.map((id) => deleteVendor(id).catch(() => null)))
        .then(() => {
          showToast(`Deleted ${deleteConfirm.length} vendor(s).`);
          setSelected([]);
          setDeleteConfirm(null);
        })
        .catch(() => {
          setDeleteConfirm(null);
        });
    } else {
      deleteVendor(deleteConfirm.id)
        .then(() => {
          setDeleteConfirm(null);
        })
        .catch(() => {
          setDeleteConfirm(null);
        });
    }
  };

  // CSV Export (Full filtered list or selected view only)
  const exportCsv = (onlySelected = false) => {
    if (onlySelected && selected.length === 0) {
      showToast("Please select vendors first to export.");
      return;
    }
    const exportItems = onlySelected
      ? vendors.filter((x) => selected.includes(x.id))
      : filteredVendors;

    if (exportItems.length === 0) {
      showToast("No vendors available to export.");
      return;
    }

    const rows = [
      [
        "Vendor Code",
        "Company Name",
        "Contact Person",
        "Email",
        "Phone",
        "City",
        "State",
        "GSTIN",
        "Payment Terms",
        "Status",
      ],
      ...exportItems.map((v) => [
        v.vendorCode || `VND-${v.id}`,
        v.name,
        v.contactPerson,
        v.email,
        v.phone,
        v.city,
        v.state,
        v.gstNumber,
        (v.paymentTerms || "NET 30").replace("_", " "),
        v.status || "ACTIVE",
      ]),
    ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vendors_${onlySelected ? "selected" : "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportItems.length} vendor(s) successfully.`);
  };

  const handleBulkStatusChange = (newStatus) => {
    if (selected.length === 0) {
      showToast("Please select vendors first.");
      return;
    }
    Promise.all(selected.map((id) => updateVendorStatus(id, newStatus).catch(() => null)))
      .then(() => {
        showToast(`Updated ${selected.length} vendor(s) to ${newStatus}.`);
        setSelected([]);
      })
      .catch((err) => {
        showToast(err?.message || "Bulk update failed.");
      });
  };

  const bulkOptions = [
    {
      label: selected.length > 0 ? `Set Active (${selected.length})` : "Set Active",
      action: () => handleBulkStatusChange("ACTIVE"),
    },
    {
      label: selected.length > 0 ? `Set Inactive (${selected.length})` : "Set Inactive",
      action: () => handleBulkStatusChange("INACTIVE"),
    },
    {
      label: selected.length > 0 ? `Export selected CSV (${selected.length})` : "Export selected CSV",
      action: () => exportCsv(true),
    },
    {
      label: selected.length > 0 ? `Delete selected (${selected.length})` : "Delete selected",
      action: () => {
        if (selected.length === 0) {
          showToast("Please select vendors first.");
          return;
        }
        setDeleteConfirm(selected);
      },
    },
    {
      label: "Clear selection",
      action: () => setSelected([]),
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI Cards for Vendors */}
      <section className="grid grid-cols-3 gap-3.5 max-[768px]:grid-cols-1">
        <KpiCard
          loading={loadingVendors}
          onClick={() => handleSubTabChange("All Vendors")}
          item={[
            "Total Vendors",
            vendors.length.toLocaleString("en-IN"),
            null,
            vendors.length === 1 ? "1 registered vendor" : `${vendors.length} registered vendors`,
            "trust",
            FiUsers,
          ]}
        />
        <KpiCard
          loading={loadingVendors}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Active" ? "All Vendors" : "Active")
          }
          item={[
            "Active Vendors",
            activeCount.toLocaleString("en-IN"),
            null,
            vendors.length > 0
              ? `${Math.round((activeCount / vendors.length) * 100)}% active rate`
              : "No active vendors",
            "green",
            FiCheckCircle,
          ]}
        />
        <KpiCard
          loading={loadingVendors}
          onClick={() =>
            handleSubTabChange(activeSubTab === "Inactive" ? "All Vendors" : "Inactive")
          }
          item={[
            "Inactive Vendors",
            inactiveCount.toLocaleString("en-IN"),
            null,
            inactiveCount > 0 ? "Requires review" : "All vendors active",
            "danger",
            FiXCircle,
          ]}
        />
      </section>

      {/* Unified Table Container Card */}
      <section className="bg-white border border-[#c2c6d5] rounded-[10px] shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
        {/* Sub-Tabs Bar */}
        <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5">
          {["All Vendors", "Active", "Inactive"].map((tabName) => {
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
              placeholder="Search vendors by code, name, phone, email, city..."
              className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
            />
          </label>
          <div className="max-md:w-full">
            <MasterDropdown
              options={["All Status", "ACTIVE", "INACTIVE"]}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                if (val === "ACTIVE") setActiveSubTab("Active");
                else if (val === "INACTIVE") setActiveSubTab("Inactive");
                else setActiveSubTab("All Vendors");
              }}
            />
          </div>
          <div className="max-md:w-full">
            <MasterDropdown
              options={dynamicPaymentTerms}
              value={termsFilter}
              onChange={setTermsFilter}
            />
          </div>
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={() => exportCsv(false)}
            title="Export vendors CSV"
          >
            <FiUpload /> Export
          </button>
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#fd661d] bg-[#fd661d] text-white hover:bg-[#e25510] shadow-[0_2px_6px_rgba(253,102,29,0.25)] transition-colors whitespace-nowrap shrink-0"
            onClick={() => navigate("/inventory/add-vendor")}
          >
            <FiPlus size={16} /> Add Vendor
          </button>
        </div>

        {/* Bulk Actions Bar */}
        <div className="py-2.5 px-3.5 bg-white border-b border-[#ededf8] flex items-center gap-2.5 text-xs flex-wrap relative z-20 max-md:p-2 max-md:px-3 max-md:text-[11px] max-md:gap-2">
          <AnimatedCheckbox
            checked={
              filteredVendors.length > 0 && selected.length === filteredVendors.length
            }
            onChange={(e) =>
              setSelected(e.target.checked ? filteredVendors.map((x) => x.id) : [])
            }
          />
          <strong className="text-xs font-extrabold text-[#191b23]">
            {selected.length} selected
          </strong>
          <span className="text-[11px] text-[#424753] font-medium">
            Select all {filteredVendors.length} on this page
          </span>
          <div className="ml-auto max-md:hidden" />
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-extrabold cursor-pointer px-2 h-[34px] inline-flex items-center whitespace-nowrap hover:text-[#003882] hover:underline transition-colors"
            onClick={() =>
              selected.length > 0
                ? setSelected([])
                : showToast("No vendors are currently selected.")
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

        {/* Vendors Table */}
        <VendorTable
          vendors={filteredVendors}
          loading={loadingVendors}
          selected={selected}
          allSelected={
            filteredVendors.length > 0 && selected.length === filteredVendors.length
          }
          onToggleSelectAll={(checked) =>
            setSelected(checked ? filteredVendors.map((x) => x.id) : [])
          }
          onToggle={(id) =>
            setSelected((s) =>
              s.includes(id) ? s.filter((v) => v !== id) : [...s, id]
            )
          }
          onViewDetails={(vendor) => setDrawerVendor(vendor)}
          onEdit={(vendor) => setModalVendor(vendor)}
          onDelete={(vendor) => setDeleteConfirm(vendor)}
          onStatusToggle={updateVendorStatus}
          totalCount={filteredVendors.length}
        />
      </section>

      {/* Add / Edit Vendor Modal */}
      {modalVendor && (
        <VendorModal
          vendor={modalVendor?.id ? modalVendor : null}
          onClose={() => setModalVendor(null)}
          onSave={handleSaveVendor}
        />
      )}

      {/* Vendor Detail Drawer */}
      {drawerVendor && (
        <VendorDrawer
          vendor={drawerVendor}
          onClose={() => setDrawerVendor(null)}
          onEdit={(vendor) => setModalVendor(vendor)}
        />
      )}

      {/* Delete Confirmation Alert Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4">
          <div className="w-[440px] max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-[#ededf8] p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-xl font-bold">
              !
            </div>
            <div>
              <h3 className="m-0 text-base font-extrabold text-[#11131b]">
                Delete Vendor{Array.isArray(deleteConfirm) ? "s" : ""}?
              </h3>
              <p className="m-0 mt-1 text-xs text-[#64748b] leading-relaxed">
                {Array.isArray(deleteConfirm) ? (
                  <>
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-[#11131b]">
                      {deleteConfirm.length} selected vendor(s)
                    </span>
                    ?
                  </>
                ) : (
                  <>
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-[#11131b]">
                      {deleteConfirm.name} ({deleteConfirm.vendorCode || "VND"})
                    </span>
                    ?
                  </>
                )}
                Vendors with purchase orders cannot be deleted and will be blocked.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#ededf8] transition-colors cursor-pointer"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="h-[38px] px-5 rounded-lg border border-red-600 bg-red-600 text-xs font-bold text-white hover:bg-red-700 transition-colors cursor-pointer"
                onClick={handleDeleteConfirm}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
