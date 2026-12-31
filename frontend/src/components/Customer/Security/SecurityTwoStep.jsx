import React from 'react';
import { Switch } from '../Profile/AccountShared';

export default function SecurityTwoStep({ twoStep, onToggle }) {
  return (
    <section className="ac-card ac-row">
      <div>
        <h3>Two-step verification</h3>
        <p>Ask for a one-time code when you sign in from a new device.</p>
      </div>

      <Switch
        checked={twoStep}
        label="Two-step verification"
        onChange={onToggle}
      />
    </section>
  );
}
