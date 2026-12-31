import React from 'react';
import { Ico, HELP_LINKS } from '../Profile/AccountShared';

export default function AccountOverviewHelp({ links = HELP_LINKS, onNavigate }) {
  const handleClick = (label) => {
    if (onNavigate) {
      onNavigate('/help');
    } else {
      window.location.href = '/help';
    }
  };

  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>Need help?</h3>
      </header>

      <div className="ac-helpgrid">
        {links.map((label) => (
          <button
            type="button"
            className="ac-helplink"
            key={label}
            onClick={() => handleClick(label)}
          >
            <Ico name="help" size={17} /> {label}
          </button>
        ))}
      </div>
    </section>
  );
}
