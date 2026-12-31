import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ACCOUNT_TABS } from './AccountShared';

export default function AccountBreadcrumb({
  currentTab = 'overview',
  onSelectTab,
  className = '',
}) {
  const navigate = useNavigate();
  const currentTabMeta = ACCOUNT_TABS.find((t) => t.id === currentTab) || ACCOUNT_TABS[0];

  const handleOverviewClick = () => {
    if (onSelectTab) {
      onSelectTab('overview');
    } else {
      navigate('/account');
    }
  };

  return (
    <div className={`sx-wrap ${className}`}>
      <nav className="ac-crumb-bar" aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="ac-side__crumb-btn"
        >
          Home
        </button>
        <span className="ac-side__crumb-sep">/</span>
        <button
          type="button"
          onClick={handleOverviewClick}
          className={`ac-side__crumb-btn ${currentTab === 'overview' ? 'is-current' : ''}`}
        >
          My account
        </button>
        {currentTab !== 'overview' && (
          <>
            <span className="ac-side__crumb-sep">/</span>
            <span className="ac-side__crumb-current">
              {currentTabMeta.label}
            </span>
          </>
        )}
      </nav>
    </div>
  );
}
