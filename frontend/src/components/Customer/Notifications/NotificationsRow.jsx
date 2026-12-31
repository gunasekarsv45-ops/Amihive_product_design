import React from 'react';
import { Switch } from '../Profile/AccountShared';

export default function NotificationsRow({ row, channels = [], prefs = {}, onFlip }) {
  return (
    <div className="ac-notif">
      <div>
        <strong>{row.title}</strong>
        <p>{row.text}</p>
      </div>

      {channels.map((c) => (
        <span className="ac-notif__cell" key={c}>
          <Switch
            checked={prefs?.[c] ?? false}
            onChange={() => onFlip && onFlip(row.id, c)}
            label={`${row.title} by ${c}`}
          />
        </span>
      ))}
    </div>
  );
}
