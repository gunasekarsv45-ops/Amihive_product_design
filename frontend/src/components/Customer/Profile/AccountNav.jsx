import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Ico, ACCOUNT_TABS } from './AccountShared';

function AccountNavComponent({ user, currentTab, onSelectTab, onLogout, showInlineBreadcrumb = false }) {
  const navigate = useNavigate();
  // Display only the first letter of their name like Google (e.g., "S")
  const firstLetter = (user?.first?.[0] || user?.name?.[0] || user?.email?.[0] || 'U').toUpperCase();
  const currentTabMeta = ACCOUNT_TABS.find((t) => t.id === currentTab) || ACCOUNT_TABS[0];

  return (
    <aside className="ac-side">
      {/* Optional inline breadcrumb (when not placed above the two-column grid) */}
      {showInlineBreadcrumb && (
        <nav className="ac-side__crumb" aria-label="Breadcrumb">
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
            onClick={() => onSelectTab('overview')}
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
      )}

      <div className="ac-user">
        <div className="ac-user__avatar" aria-label={`Avatar for ${user?.first || 'User'}`}>
          {firstLetter}
        </div>

        <div className="ac-user__meta">
          <span className="font-body-sm">Hello,</span>
          <strong className="font-title-editorial">
            {user?.first || 'Guest'} {user?.last || ''}
          </strong>
        </div>
      </div>

      <nav className="ac-nav" aria-label="Account sections">
        {ACCOUNT_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`ac-nav__btn ${currentTab === t.id ? 'is-on' : ''}`}
            aria-current={currentTab === t.id ? 'page' : undefined}
            onClick={() => onSelectTab(t.id)}
          >
            <Ico name={t.icon} size={18} />
            <span>{t.label}</span>
          </button>
        ))}

        <button type="button" className="ac-nav__btn ac-nav__btn--logout" onClick={onLogout}>
          <Ico name="logout" size={18} />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}

const AccountNav = React.memo(AccountNavComponent);
export default AccountNav;
