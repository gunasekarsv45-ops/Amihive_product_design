import React from 'react';
import { Field } from '../Profile/AccountShared';

export default function PaymentsSavedUpi({
  upis = [],
  onRemoveUpi,
  upiInput = '',
  onChangeUpi,
  onAddUpi,
  upiErr = '',
}) {
  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>Saved UPI IDs</h3>
      </header>

      {upis.length > 0 ? (
        <ul className="ac-list">
          {upis.map((u) => (
            <li key={u}>
              <span>{u}</span>

              <button
                type="button"
                className="sx-linkbtn"
                onClick={() => onRemoveUpi(u)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ac-note mb-4 text-[#707776]">No saved UPI IDs.</p>
      )}

      <div className="ac-inline">
        <Field label="Add a UPI ID" error={upiErr}>
          <input
            className="ac-input"
            placeholder="name@bank"
            value={upiInput}
            onChange={(e) => onChangeUpi(e.target.value)}
          />
        </Field>

        <button
          type="button"
          className="sx-btn sx-btn--ink sx-btn--sm"
          onClick={onAddUpi}
        >
          Save UPI ID
        </button>
      </div>
    </section>
  );
}
