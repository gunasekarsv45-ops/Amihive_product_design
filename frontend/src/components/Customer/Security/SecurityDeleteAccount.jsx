import React, { useState } from 'react';
import { Field } from '../Profile/AccountShared';

export default function SecurityDeleteAccount({ onDeleteConfirmed }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteText, setDeleteText] = useState('');

  const handleConfirm = () => {
    if (deleteText === 'DELETE') {
      if (onDeleteConfirmed) onDeleteConfirmed();
      setConfirmDelete(false);
      setDeleteText('');
    }
  };

  return (
    <section className="ac-card ac-danger">
      <header className="ac-card__head">
        <h3>Delete account</h3>
      </header>

      <p>
        Deleting your account removes your orders history, saved addresses, wallet balance and points.
        This cannot be undone.
      </p>

      {!confirmDelete ? (
        <button
          type="button"
          className="sx-btn sx-btn--ghost sx-btn--sm ac-danger__btn"
          onClick={() => setConfirmDelete(true)}
        >
          Delete my account
        </button>
      ) : (
        <div className="ac-inline">
          <Field label="Type DELETE to confirm">
            <input
              className="ac-input"
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              placeholder="DELETE"
            />
          </Field>

          <button
            type="button"
            className="sx-btn sx-btn--sm ac-danger__confirm"
            disabled={deleteText !== 'DELETE'}
            onClick={handleConfirm}
          >
            Confirm delete
          </button>

          <button
            type="button"
            className="sx-btn sx-btn--ghost sx-btn--sm"
            onClick={() => {
              setConfirmDelete(false);
              setDeleteText('');
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </section>
  );
}
