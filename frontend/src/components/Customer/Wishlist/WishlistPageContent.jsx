import React from "react";
import WishlistBreadcrumbStatus from "./WishlistBreadcrumbStatus";
import WishlistVaultHero from "./WishlistVaultHero";
import WishlistToolbar from "./WishlistToolbar";
import WishlistProductGrid from "./WishlistProductGrid";
import WishlistListView from "./WishlistListView";
import WishlistEmptyState from "./WishlistEmptyState";
import WishlistProductSkeleton from "./WishlistProductSkeleton";

export default function WishlistPageContent({
  isLoading = false,
  totalItems = 0,
  totalValue = 0,
  tabs = [],
  activeTab = "all",
  onSelectTab,
  sortBy = "default",
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
  sortedItems = [],
  hasItemsTotal = false,
  onShare,
  onMoveAllToCart,
  onMoveToCart,
  onRemove,
  onInspect,
  onToggleAlert,
  onExplore,
  onResetFilter,
}) {
  return (
    <div className="w-full max-w-7xl mx-auto px-margin-mobile lg:px-margin py-space-lg">
      {/* Breadcrumb & Live Pipeline Status */}
      <WishlistBreadcrumbStatus
        totalItems={totalItems}
        onShare={onShare}
        onMoveAllToCart={totalItems > 0 ? onMoveAllToCart : null}
      />

      {/* Architectural Horological Vault Hero Gauge */}
      <WishlistVaultHero totalItems={totalItems} totalValue={totalValue} />

      {/* Main Wishlist Content */}
      <div className="w-full flex flex-col gap-space-md">
        {/* Category Filter Tabs & Toolbar */}
        <WishlistToolbar
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          sortBy={sortBy}
          onSortChange={onSortChange}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
        />

        {/* Wishlist Items Grid / List View / Empty State */}
        {isLoading ? (
          <WishlistProductSkeleton count={6} />
        ) : sortedItems.length === 0 ? (
          <WishlistEmptyState
            hasItemsTotal={hasItemsTotal}
            onExplore={onExplore}
            onResetFilter={onResetFilter}
          />
        ) : viewMode === "grid" ? (
          <WishlistProductGrid
            items={sortedItems}
            onMoveToCart={onMoveToCart}
            onRemove={onRemove}
            onInspect={onInspect}
            onToggleAlert={onToggleAlert}
          />
        ) : (
          <WishlistListView
            items={sortedItems}
            onMoveToCart={onMoveToCart}
            onRemove={onRemove}
            onInspect={onInspect}
          />
        )}
      </div>
    </div>
  );
}
