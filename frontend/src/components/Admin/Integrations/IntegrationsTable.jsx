import React, { useMemo, useState, useEffect } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiEye,
  FiSettings,
  FiTrash2,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import {
  categoryClass,
  IntegrationBrandIcon,
  IntegrationTableStatus,
  SyncTime,
} from "./IntegrationsShared";
import { IntegrationFilters, IntegrationTabs } from "./IntegrationsFilters";

export function IntegrationRow({ integration, isSelected, onSelect, onEdit, onMore }) {
  return (
    <tr
      className={`h-[60px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fcfdff] ${
        isSelected ? "bg-[#f0f5ff]" : ""
      }`}
    >
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle first:pl-[18px]">
        <button
          type="button"
          style={{ all: "unset", cursor: "pointer" }}
          onClick={() => onSelect(integration)}
        >
          <div className="flex items-center gap-3 h-full">
            <span className="w-9 h-9 shrink-0 rounded-[9px] grid place-items-center bg-[#f6f8fc] border border-[#ebeff5] text-xl">
              <IntegrationBrandIcon brand={integration.brand} />
            </span>
            <div>
              <strong className="block text-[#17203a] text-[12.5px] font-bold m-0 p-0 leading-[1.2]">
                {integration.name}
              </strong>
              <small className="block mt-0.5 text-[#69748b] text-[10.5px] font-medium m-0 p-0 leading-[1.2]">
                {integration.subtitle}
              </small>
            </div>
          </div>
        </button>
      </td>
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle">
        <span
          className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[10.5px] font-bold ${categoryClass(
            integration.category
          )}`}
        >
          {integration.category}
        </span>
      </td>
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle">
        <IntegrationTableStatus status={integration.status} />
      </td>
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle">
        <SyncTime primary={integration.lastSyncPrimary} secondary={integration.lastSyncSecondary} />
      </td>
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-[18px] whitespace-nowrap align-middle">
        <SyncTime
          primary={integration.nextSyncPrimary}
          secondary={integration.nextSyncSecondary}
          retry={integration.status === "Failed"}
        />
      </td>
      <td className="h-[60px] border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] px-3.5 w-[130px] text-center whitespace-nowrap align-middle">
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            className={`w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] ${
              isSelected ? "!border-[#0056c3] !bg-[#f3f3fe] !text-[#0056c3]" : ""
            }`}
            onClick={() => onSelect(integration)}
            aria-label={`View details for ${integration.name}`}
            title="View Details"
          >
            <FiEye />
          </button>
          <button
            type="button"
            className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={() => onEdit(integration)}
            aria-label={`Edit ${integration.name}`}
            title="Edit Configuration"
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#ffe8eb] hover:border-[#D32F2F] hover:text-[#D32F2F]"
            onClick={() => onMore(integration)}
            aria-label={`Delete ${integration.name}`}
            title="Delete Integration"
          >
            <FiTrash2 />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function DesktopIntegrationTable({
  integrations,
  selectedId,
  onSelect,
  onEdit,
  onMore,
  loading = false,
  pageSize = 6,
}) {
  return (
    <div className="overflow-x-auto max-md:hidden">
      <table className="w-full min-w-[860px] border-collapse border-spacing-0">
        <thead>
          <tr className="h-11 bg-[#f3f3fe]">
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle first:pl-[18px] first:rounded-tl-[10px]">
              Integration
            </th>
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
              Category
            </th>
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
              Status
            </th>
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
              Last Sync
            </th>
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">
              Next Sync
            </th>
            <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 w-[130px] whitespace-nowrap align-middle last:rounded-tr-[10px]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: pageSize || 6 }).map((_, i) => (
              <tr key={i} className="h-[60px] border-b border-[#ededf8]">
                <td className="px-[18px]">
                  <div className="flex items-center gap-2.5">
                    <div className="skeleton-shimmer w-[34px] h-[34px] rounded-lg shrink-0" />
                    <div className="flex-1">
                      <div className="skeleton-shimmer w-[110px] h-[15px] rounded mb-1" />
                      <div className="skeleton-shimmer w-[80px] h-3 rounded" />
                    </div>
                  </div>
                </td>
                <td className="px-[18px]">
                  <div className="skeleton-shimmer w-[75px] h-5 rounded-full" />
                </td>
                <td className="px-[18px]">
                  <div className="skeleton-shimmer w-[60px] h-5 rounded-full" />
                </td>
                <td className="px-[18px]">
                  <div className="skeleton-shimmer w-[80px] h-3.5 rounded mb-1" />
                  <div className="skeleton-shimmer w-[50px] h-[11px] rounded" />
                </td>
                <td className="px-[18px]">
                  <div className="skeleton-shimmer w-[80px] h-3.5 rounded mb-1" />
                  <div className="skeleton-shimmer w-[50px] h-[11px] rounded" />
                </td>
                <td className="px-3.5 text-center">
                  <div className="skeleton-shimmer w-[45px] h-6 rounded mx-auto" />
                </td>
              </tr>
            ))
          ) : integrations.length === 0 ? (
            <tr>
              <td colSpan={6} className="h-44 text-center">
                <div className="flex flex-col items-center justify-center p-8 text-[#69748b]">
                  <p className="text-sm font-semibold mb-1 text-[#191b23]">No integrations found</p>
                  <p className="text-xs text-[#8c97ac]">Connect an integration or adjust your search filters.</p>
                </div>
              </td>
            </tr>
          ) : (
            integrations.map((integration) => (
              <IntegrationRow
                key={integration.id}
                integration={integration}
                isSelected={integration.id === selectedId}
                onSelect={onSelect}
                onEdit={onEdit}
                onMore={onMore}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function MobileIntegrationList({
  integrations,
  onSelect,
  onEdit,
  loading = false,
  pageSize = 4,
}) {
  return loading ? (
    <div className="flex flex-col gap-3 py-3 md:hidden">
      {Array.from({ length: pageSize || 4 }).map((_, idx) => (
        <div
          key={idx}
          className="p-3.5 bg-white rounded-[10px] border border-[#dfe4ef]"
        >
          <div className="flex justify-between mb-2">
            <div className="skeleton-shimmer w-[110px] h-4 rounded" />
            <div className="skeleton-shimmer w-[60px] h-[18px] rounded-full" />
          </div>
          <div className="skeleton-shimmer w-3/5 h-3 rounded mb-1.5" />
          <div className="skeleton-shimmer w-2/5 h-3 rounded" />
        </div>
      ))}
    </div>
  ) : integrations.length === 0 ? (
    <div className="py-8 text-center text-sm font-medium text-[#69748b] md:hidden">
      No integrations found
    </div>
  ) : (
    <MobileTableCards
      items={integrations}
      renderItem={(integration) => (
        <MobileTableCard
          key={integration.id}
          title={integration.name}
          subtitle={integration.subtitle}
          badge={<IntegrationTableStatus status={integration.status} />}
          meta={[
            { label: "Category", value: integration.category },
            { label: "Last Sync", value: integration.lastSyncPrimary },
            { label: "Next Sync", value: integration.nextSyncPrimary },
            { label: "Frequency", value: integration.frequency },
          ]}
          actions={
            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                className="mobile-table-card-action-btn"
                onClick={() => onSelect(integration)}
              >
                <FiEye /> View Details
              </button>
              <button
                type="button"
                className="mobile-table-card-action-btn"
                onClick={() => onEdit(integration)}
              >
                <FiSettings /> Configure
              </button>
            </div>
          }
        />
      )}
    />
  );
}

export { default as Pagination } from "../Universal/AdminPagination";

export function IntegrationsCard({
  loading = false,
  integrations = [],
  allIntegrations,
  tab,
  setTab,
  category,
  setCategory,
  search,
  setSearch,
  failedOnly,
  setFailedOnly,
  categories,
  selectedId,
  onSelect,
  onEdit,
  onMore,
  onToast,
  tabCounts,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(integrations.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [integrations.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, integrations.length);
  const displayedIntegrations = integrations.slice(startIndex, endIndex);

  const counts = useMemo(() => {
    if (tabCounts) {
      return {
        all: tabCounts.total ?? tabCounts.all ?? 0,
        active: tabCounts.active ?? 0,
        inactive: tabCounts.inactive ?? 0,
        failed: tabCounts.failed ?? 0,
      };
    }
    const list = allIntegrations || integrations || [];
    return {
      all: list.length,
      active: list.filter((i) => i.status === "Active").length,
      inactive: list.filter((i) => i.status === "Inactive").length,
      failed: list.filter((i) => i.status === "Failed").length,
    };
  }, [tabCounts, allIntegrations, integrations]);

  return (
    <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-visible">
      <IntegrationTabs active={tab} onChange={setTab} counts={counts} />

      <IntegrationFilters
        category={category}
        setCategory={setCategory}
        search={search}
        setSearch={setSearch}
        failedOnly={failedOnly}
        setFailedOnly={setFailedOnly}
        categories={categories}
        onToast={onToast}
      />

      <DesktopIntegrationTable
        integrations={displayedIntegrations}
        selectedId={selectedId}
        onSelect={onSelect}
        onEdit={onEdit}
        onMore={onMore}
        loading={loading}
        pageSize={pageSize}
      />
      <MobileIntegrationList
        integrations={displayedIntegrations}
        onSelect={onSelect}
        onEdit={onEdit}
        loading={loading}
        pageSize={pageSize}
      />

      {/* Pagination Footer with "Per page: [ 6 v ]" */}
      <div className="flex items-center justify-between p-3.5 px-4 border-t border-[#ededf8] text-xs font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {integrations.length === 0 ? 0 : startIndex + 1}–{endIndex} of {integrations.length} integrations
          </span>
          <div className="flex items-center gap-2 text-xs text-[#737785]">
            <span>Per page:</span>
            <MasterDropdown
              options={[5, 6, 10, 20]}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setCurrentPage(1);
              }}
              dropUp
              compact
            />
          </div>
        </div>

        {totalPages > 0 && (
          <AdminPagination
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </section>
  );
}

export default IntegrationsCard;
