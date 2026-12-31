import React, { useState } from 'react';
import { Field } from '../Profile/AccountShared';
import securityService from '../../../services/Customer/securityService';
import { useAuth } from '../../../context/AuthContext';

export const STRENGTH_LABEL = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export function strengthOf(pw) {
  let s = 0;
  if (!pw) return 0;
  if (pw.length >= 8) s += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s += 1;
  if (/\d/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  return s;
}

export default function SecurityChangePassword({ user, onPasswordUpdated }) {
  const { currentUser } = useAuth();
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Email for password managers (comes from the signed-in user loaded from the API)
  const userEmail = user?.email || currentUser?.email || '';

  const strength = strengthOf(pw.next);
  const set = (k) => (e) => {
    setPw((v) => ({ ...v, [k]: e.target.value }));
    if (err[k] || err.form) {
      setErr((prev) => ({ ...prev, [k]: undefined, form: undefined }));
    }
  };

  const submit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const nextErrors = {};

    if (!pw.current) nextErrors.current = 'Enter your current password.';
    if (pw.next.length < 8) nextErrors.next = 'Use at least 8 characters.';
    else if (pw.next === pw.current) nextErrors.next = 'New password must be different from current password.';
    if (pw.confirm !== pw.next) nextErrors.confirm = 'Passwords do not match.';

    if (Object.keys(nextErrors).length > 0) {
      setErr(nextErrors);
      return;
    }

    setErr({});
    setIsSubmitting(true);

    // Call PUT /api/profile/password with { currentPassword, newPassword } (confirm is NEVER sent)
    securityService
      .changePassword({
        currentPassword: pw.current,
        newPassword: pw.next,
      })
      .then(() => {
        setPw({ current: '', next: '', confirm: '' });
        if (onPasswordUpdated) {
          onPasswordUpdated();
        }
      })
      .catch((error) => {
        const msg = error?.message || 'Could not update password. Please check your current password.';
        setErr({ form: msg });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>Change password</h3>

        <button
          type="button"
          className="sx-linkbtn"
          onClick={() => setShow((s) => !s)}
        >
          {show ? 'Hide passwords' : 'Show passwords'}
        </button>
      </header>

      {err.form && (
        <div className="mb-4 p-3 bg-[#FFF5F5] border border-[#F5C2C2] text-[#B82B2B] text-sm rounded">
          {err.form}
        </div>
      )}

      <form onSubmit={submit} autoComplete="on" className="flex flex-col gap-6 mt-2">
        {/* Hidden username field for browser credential managers & accessibility to prevent DOM scan lag */}
        <input
          type="text"
          name="username"
          id="change-password-username"
          value={userEmail}
          autoComplete="username"
          tabIndex={-1}
          aria-hidden="true"
          readOnly
          className="sr-only"
        />

        <div className="ac-formgrid">
          <Field label="Current password" error={err.current}>
            <input
              id="current-password"
              name="current-password"
              className="ac-input"
              type={show ? 'text' : 'password'}
              value={pw.current}
              onChange={set('current')}
              autoComplete="current-password"
              disabled={isSubmitting}
            />
          </Field>

          <span className="ac-formgrid__spacer" />

          <Field label="New password" error={err.next}>
            <input
              id="new-password"
              name="new-password"
              className="ac-input"
              type={show ? 'text' : 'password'}
              value={pw.next}
              onChange={set('next')}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
          </Field>

          <Field label="Confirm new password" error={err.confirm}>
            <input
              id="confirm-password"
              name="confirm-password"
              className="ac-input"
              type={show ? 'text' : 'password'}
              value={pw.confirm}
              onChange={set('confirm')}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
          </Field>
        </div>

        {pw.next && (
          <div className="ac-strength" data-level={strength}>
            <div className="ac-strength__bars">
              {[1, 2, 3, 4].map((n) => (
                <i key={n} className={n <= strength ? 'is-on' : ''} />
              ))}
            </div>
            <span>{STRENGTH_LABEL[strength]}</span>
          </div>
        )}

        <div className="ac-actions pt-3 mt-1">
          <button
            type="submit"
            className="sx-btn sx-btn--signal sx-btn--sm tracking-[0.08em] px-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating password...' : 'Update password'}
          </button>
        </div>
      </form>
    </section>
  );
}