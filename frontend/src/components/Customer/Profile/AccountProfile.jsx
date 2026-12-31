import React from 'react';
import { PanelHead, EditCard } from './AccountShared';

// Backend enum values: MALE | FEMALE | PREFER_NOT_TO_SAY
const normalizeGender = (g) => {
  const v = String(g || '').trim().toUpperCase();
  if (v === 'OTHER') return 'PREFER_NOT_TO_SAY';
  return ['MALE', 'FEMALE', 'PREFER_NOT_TO_SAY'].includes(v) ? v : '';
};

export default function AccountProfile({ user, onSaved, loading = false }) {
  const digits = (max) => (v) => v.replace(/\D/g, '').slice(0, max);

  return (
    <>
      <PanelHead
        title="Profile information"
        text="Keep your personal details up to date. They are used on invoices and delivery."
      />

      {loading && (
        <div className="flex flex-col gap-6 animate-pulse pt-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col gap-4 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="h-5 w-40 rounded bg-gray-200" />
                <div className="h-8 w-16 rounded-lg bg-gray-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-24 rounded bg-gray-100" />
                  <div className="h-10 w-full rounded-lg bg-gray-50 border border-gray-200" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-3.5 w-24 rounded bg-gray-100" />
                  <div className="h-10 w-full rounded-lg bg-gray-50 border border-gray-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <>
          {/* key forces the card to re-initialise when the backend data arrives */}
          <EditCard
            key={`personal-${user?.first || ''}-${user?.last || ''}-${normalizeGender(user?.gender)}`}
            title="Personal information"
        initial={{
          first: user?.first || '',
          last: user?.last || '',
          gender: normalizeGender(user?.gender),
        }}
        onSaved={onSaved}
        fields={[
          { key: 'first', label: 'First name', check: (v) => v?.trim().length > 0, error: 'Enter your first name.' },
          { key: 'last', label: 'Last name', check: (v) => v?.trim().length > 0, error: 'Enter your last name.' },
          {
            key: 'gender',
            label: 'Your gender',
            type: 'radio',
            options: [
              { value: 'MALE', label: 'Male' },
              { value: 'FEMALE', label: 'Female' },
              { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
            ],
          },
        ]}
      />

      <EditCard
        title="Email address"
        note="Email address is anchored to your login identity and cannot be edited directly."
        initial={{ email: user?.email || '' }}
        editable={false}
        readOnlyBadge="Verified · Read-only"
        fields={[
          {
            key: 'email',
            label: 'Email address',
            type: 'email',
          },
        ]}
      />

      <EditCard
        title="Mobile number"
        note="Used for delivery tracking and updates. Optional +, 10-15 digits. Blank clears mobile."
        initial={{ mobile: user?.mobile || '' }}
        onSaved={onSaved}
        fields={[
          {
            key: 'mobile',
            label: 'Mobile number',
            inputMode: 'tel',
            placeholder: 'Enter 10-digit mobile number',
            format: (v) => v.replace(/[^\d+]/g, '').slice(0, 16),
            check: (v) => !v || /^\+?[0-9]{10,15}$/.test(v.replace(/[\s-]/g, '')),
            error: 'Enter a valid mobile number (optional +, 10-15 digits).',
          },
        ]}
      />

      <section className="ac-card ac-faq">
        <header className="ac-card__head">
          <h3>Frequently asked questions</h3>
        </header>

        <details>
          <summary>What happens when I update my email or mobile number?</summary>
          <p>Your account stays the same. Order updates and invoices simply go to the new contact details.</p>
        </details>

        <details>
          <summary>Does my name have to match my payment card?</summary>
          <p>No, but a matching name on the delivery address helps couriers hand over insured shipments faster.</p>
        </details>

        <details>
          <summary>How do I delete my account?</summary>
          <p>Open Login and security and use the Delete account section at the bottom of that page.</p>
        </details>
      </section>
      </>
      )}
    </>
  );
}