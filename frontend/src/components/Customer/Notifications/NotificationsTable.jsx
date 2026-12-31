import React from 'react';
import NotificationsRow from './NotificationsRow';

export default function NotificationsTable({
  channels = [],
  rows = [],
  prefs = {},
  onFlip,
  onSave,
}) {
  return (
    <section className="ac-card">
      <div className="ac-notif ac-notif--head">
        <span />
        {channels.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>

      {rows.map((r) => (
        <NotificationsRow
          key={r.id}
          row={r}
          channels={channels}
          prefs={prefs[r.id]}
          onFlip={onFlip}
        />
      ))}

      <div className="ac-actions">
        <button
          type="button"
          className="sx-btn sx-btn--signal sx-btn--sm"
          onClick={onSave}
        >
          Save preferences
        </button>
      </div>
    </section>
  );
}
