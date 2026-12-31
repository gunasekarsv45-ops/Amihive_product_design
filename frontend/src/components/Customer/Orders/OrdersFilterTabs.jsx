import React from 'react';

const DEFAULT_FILTERS = [
  { id: 'all', label: 'All orders' },
  { id: 'transit', label: 'In transit' },
  { id: 'delivered', label: 'Completed' },
  { id: 'returned', label: 'Returned' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function OrdersFilterTabs({
  filters = DEFAULT_FILTERS,
  activeFilter,
  filter,
  onSelectFilter,
}) {
  const current = activeFilter ?? filter ?? 'all';

  const isTabActive = (tabId) => {
    if (current === tabId) return true;
    if (tabId === 'delivered' && current === 'completed') return true;
    if (tabId === 'completed' && current === 'delivered') return true;
    return false;
  };

  return (
    <div className="ac-tabs" role="tablist" aria-label="Filter orders">
      {filters.map((f) => {
        const active = isTabActive(f.id);
        return (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`ac-tabs__btn ${active ? 'is-on' : ''}`}
            onClick={() => onSelectFilter && onSelectFilter(f.id)}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
