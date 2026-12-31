import React, { useState, useEffect, useCallback } from 'react';

/* ------------------------------------------------------------------
   SVG PATHS & ICON COMPONENT
------------------------------------------------------------------- */
export const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4.2-4.2',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0',
  bag: 'M5 8h14l-1 12H6L5 8zM9 8V7a3 3 0 0 1 6 0v1',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  arrow: 'M6 12h12M13 7l5 5-5 5',
  check: 'M5 12l5 5 9-10',
  plus: 'M12 5v14M5 12h14',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M8.5 18.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM18.5 18.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3zM9 12l2 2 4-4',
  returns: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  filter: 'M4 5h16l-6 8v6l-4-2v-4z',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 11a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 12 11z',
  card: 'M3 7h18v10H3zM3 10h18M7 15h4',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8h.01',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2 0-4-1-4-3s3-2 4 3zM12 7c2 0 4-1 4-3s-3-2-4 3z',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  logout: 'M10 5H5v14h5M15 8l4 4-4 4M19 12H9',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  phone: 'M5 4h3l2 5-2 2c1 3 3 5 6 6l2-2 5 2v3c0 1-1 2-2 2C10.5 22 2 13.5 2 6c0-1 1-2 2-2z',
  chat: 'M4 5h16v11H8l-4 4V5z',
  percent: 'M19 5 5 19M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  up: 'M12 19V5M5 12l7-7 7 7',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeoff: 'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6C3.7 8.4 2 12 2 12s4 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2',
};

export function Ico({ name, size = 18, filled = false, className = '' }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      className={`sx-ico ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/* ------------------------------------------------------------------
   IMAGE LIBRARY & SMART IMAGE
------------------------------------------------------------------- */
export const PHOTO = {};

export const img = (key) => {
  if (!key) return FALLBACK_SVG;
  if (key.startsWith('http') || key.startsWith('/') || key.startsWith('data:')) return key;
  return FALLBACK_SVG;
};

const FALLBACK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#dfe6e7"/><circle cx="200" cy="200" r="112" fill="#0b3a40"/><circle cx="200" cy="200" r="98" fill="none" stroke="#9fb4b8" stroke-width="3" stroke-dasharray="2 11"/><path d="M200 200v-70M200 200l46 28" stroke="#f4f7f7" stroke-width="6" stroke-linecap="round"/><path d="M200 214l-30-62" stroke="#f2542d" stroke-width="3" stroke-linecap="round"/></svg>'
)}`;

export function SmartImage({ src, alt, className, eager = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <img
      className={className}
      src={failed || !src ? FALLBACK_SVG : src}
      alt={alt || ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/* ------------------------------------------------------------------
   FORMATTERS & HELPERS
------------------------------------------------------------------- */
export const formatPrice = (value) => new Intl.NumberFormat('en-IN').format(value || 0);

export function Stars({ value = 5 }) {
  return (
    <span className="sx-stars inline-flex gap-0.5 text-[#C7A66A]">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= Math.round(value) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

export function useToast() {
  const show = useCallback(() => {}, []);
  return [null, show];
}

/* ------------------------------------------------------------------
   FORM & LAYOUT COMPONENTS
------------------------------------------------------------------- */
export function Field({ label, error, children }) {
  return (
    <label className="ac-field">
      <span>{label}</span>
      {children}
      {error && <em className="ac-field__err">{error}</em>}
    </label>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="ac-switch">
      <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} />
      <span />
    </label>
  );
}

export function PanelHead({ title, text }) {
  return (
    <div className="ac-panelhead">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div>
  );
}

export function EditCard({ title, note, fields, initial, onSaved, editable = true, readOnlyBadge }) {
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [vals, setVals] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setVals(initial);
    setDraft(initial);
  }, [initial]);

  const start = () => {
    setDraft(vals);
    setErrors({});
    setEditing(true);
  };

  const save = () => {
    const next = {};

    fields.forEach((f) => {
      if (f.check && !f.check(draft[f.key])) next[f.key] = f.error;
    });

    setErrors(next);
    if (Object.keys(next).length) return;

    if (onSaved) {
      setIsSaving(true);
      const res = onSaved(title, draft);
      if (res && typeof res.then === 'function') {
        res
          .then(() => {
            setVals(draft);
            setEditing(false);
          })
          .catch(() => {
            // Keep editing so user can amend their input
          })
          .finally(() => {
            setIsSaving(false);
          });
        return;
      }
    }

    setVals(draft);
    setEditing(false);
    setIsSaving(false);
  };

  const source = editing ? draft : vals;

  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>{title}</h3>

        {!editing && editable && (
          <button type="button" className="sx-linkbtn" onClick={start}>
            <Ico name="edit" size={15} /> Edit
          </button>
        )}

        {!editing && !editable && readOnlyBadge && (
          <span className="text-xs text-[#707776] bg-[#E7E1D2]/60 px-2.5 py-1 rounded-full font-medium">
            {readOnlyBadge}
          </span>
        )}
      </header>

      <div className="ac-formgrid">
        {fields.map((f) => (
          <Field key={f.key} label={f.label} error={errors[f.key]}>
            {f.type === 'radio' ? (
              <div className="ac-radios">
                {f.options.map((o) => (
                  <label key={o.value} className="ac-radio">
                    <input
                      type="radio"
                      name={`${title}-${f.key}`}
                      disabled={!editing}
                      checked={source[f.key] === o.value}
                      onChange={() => setDraft((d) => ({ ...d, [f.key]: o.value }))}
                    />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                className="ac-input"
                type={f.type || 'text'}
                inputMode={f.inputMode}
                disabled={!editing}
                value={source[f.key] || ''}
                placeholder={f.placeholder}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [f.key]: f.format ? f.format(e.target.value) : e.target.value }))
                }
              />
            )}
          </Field>
        ))}
      </div>

      {editing && (
        <div className="ac-actions">
          <button
            type="button"
            className="sx-btn sx-btn--signal sx-btn--sm"
            onClick={save}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>

          <button
            type="button"
            className="sx-btn sx-btn--ghost sx-btn--sm"
            onClick={() => setEditing(false)}
            disabled={isSaving}
          >
            Cancel
          </button>
        </div>
      )}

      {note && <p className="ac-note">{note}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------
   DEFAULT CONSTANTS & DEMO DATA
------------------------------------------------------------------- */
export const DEFAULT_USER = {
  first: '',
  last: '',
  email: '',
  mobile: '',
  gender: '',
  since: '',
};

export const ACCOUNT_TABS = [
  { id: 'overview', label: 'Account overview', icon: 'grid' },
  { id: 'profile', label: 'Profile information', icon: 'user' },
  { id: 'orders', label: 'My orders', icon: 'box' },
  { id: 'addresses', label: 'Manage addresses', icon: 'pin' },
  { id: 'payments', label: 'Payments and wallet', icon: 'card' },
  { id: 'wishlist', label: 'My wishlist', icon: 'heart' },
  { id: 'coupons', label: 'Coupons and rewards', icon: 'tag' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'security', label: 'Login and security', icon: 'lock' },
];

export const ORDER_STEPS = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
export const ORDER_STATUS_LABEL = {
  placed: 'Order Placed',
  transit: 'In transit',
  delivered: 'Completed',
  completed: 'Completed',
  returned: 'Returned',
  cancelled: 'Cancelled',
};

export const ACCOUNT_ORDERS = [];

export const ACCOUNT_ADDRESSES_INITIAL = [];

export const ACCOUNT_CARDS_INITIAL = [];

export const ACCOUNT_COUPONS = [];

export const ACCOUNT_NOTIF_ROWS = [
  { id: 'orders', title: 'Order and delivery updates', text: 'Shipping, delivery and return status.' },
  { id: 'offers', title: 'Offers and deals', text: 'Deals of the day, coupons and sales.' },
  { id: 'drops', title: 'New collection drops', text: 'Early access to new Amihive releases.' },
  { id: 'price', title: 'Wishlist price drops', text: 'When a saved item goes on offer.' },
];

export const ACCOUNT_NOTIF_CHANNELS = ['Email', 'SMS', 'WhatsApp'];

export const ACCOUNT_SESSIONS_INITIAL = [];

export const ACCOUNT_PRODUCTS = [];

export const HELP_LINKS = ['Track a package', 'Return or exchange an item', 'Warranty claims', 'Contact support'];
