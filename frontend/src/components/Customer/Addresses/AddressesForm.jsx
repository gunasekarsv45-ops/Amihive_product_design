import React, { useState } from 'react';
import { Field } from '../Profile/AccountShared';

export const EMPTY_ADDR = {
  name: '',
  phone: '',
  pincode: '',
  line: '',
  city: '',
  state: '',
  type: 'Home',
};

export default function AddressesForm({ initial = EMPTY_ADDR, onSave, onCancel, isSaving = false }) {
  const [f, setF] = useState(() => ({
    id: initial?.id,
    name: initial?.name || initial?.fullName || '',
    phone: initial?.phone || initial?.mobile || '',
    pincode: initial?.pincode || '',
    line: initial?.line || initial?.address || '',
    city: initial?.city || '',
    state: initial?.state || '',
    type:
      String(initial?.type || initial?.addressType || 'HOME').toUpperCase() === 'WORK'
        ? 'Work'
        : 'Home',
    isDefault: Boolean(initial?.isDefault ?? initial?.defaultAddress),
  }));
  const [err, setErr] = useState({});

  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const setDigits = (k, max) => (e) =>
    setF((v) => ({ ...v, [k]: e.target.value.replace(/\D/g, '').slice(0, max) }));

  const submit = () => {
    const next = {};

    if (!f.name?.trim()) next.name = 'Enter the full name.';
    if (!/^\+?[0-9]{10,15}$/.test((f.phone || '').replace(/[\s-]/g, '')))
      next.phone = 'Enter a valid 10-15 digit mobile number.';
    if (!/^\d{6}$/.test(f.pincode || '')) next.pincode = 'Enter a 6 digit pincode.';
    if (!f.line?.trim()) next.line = 'Enter the address.';
    if (!f.city?.trim()) next.city = 'Enter the city.';
    if (!f.state?.trim()) next.state = 'Enter the state.';

    setErr(next);
    if (Object.keys(next).length === 0) onSave(f);
  };

  return (
    <section className="ac-card ac-card--form">
      <header className="ac-card__head">
        <h3>{initial.id ? 'Edit address' : 'Add a new address'}</h3>
      </header>

      <div className="ac-formgrid">
        <Field label="Full name" error={err.name}>
          <input className="ac-input" value={f.name || ''} onChange={set('name')} />
        </Field>

        <Field label="Mobile number" error={err.phone}>
          <input
            className="ac-input"
            inputMode="numeric"
            value={f.phone || ''}
            onChange={setDigits('phone', 10)}
          />
        </Field>

        <Field label="Pincode" error={err.pincode}>
          <input
            className="ac-input"
            inputMode="numeric"
            value={f.pincode || ''}
            onChange={setDigits('pincode', 6)}
          />
        </Field>

        <Field label="City" error={err.city}>
          <input className="ac-input" value={f.city || ''} onChange={set('city')} />
        </Field>

        <Field label="State" error={err.state}>
          <input className="ac-input" value={f.state || ''} onChange={set('state')} />
        </Field>

        <Field label="Address type">
          <div className="ac-radios">
            {['Home', 'Work'].map((t) => (
              <label className="ac-radio" key={t}>
                <input
                  type="radio"
                  name="addr-type"
                  checked={f.type === t}
                  onChange={() => setF((v) => ({ ...v, type: t }))}
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </Field>

        <div className="ac-formgrid__full">
          <Field label="Address (house no., building, street, area)" error={err.line}>
            <textarea
              className="ac-input ac-input--area"
              rows={3}
              value={f.line || ''}
              onChange={set('line')}
            />
          </Field>
        </div>
      </div>

      <div className="ac-actions">
        <button
          type="button"
          className="sx-btn sx-btn--signal sx-btn--sm"
          onClick={submit}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save address'}
        </button>

        <button
          type="button"
          className="sx-btn sx-btn--ghost sx-btn--sm"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}
