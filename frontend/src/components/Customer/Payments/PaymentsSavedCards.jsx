import React from 'react';
import MasterDeleteButton from '../Universal/MasterDeleteButton';
import { Ico } from '../Profile/AccountShared';

export default function PaymentsSavedCards({
  cards = [],
  onRemoveCard,
  onAddCard,
}) {
  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>Saved cards</h3>
      </header>

      <div className="ac-cardlist">
        {cards.map((c) => (
          <div className="ac-paycard" key={c.id}>
            <span className="ac-paycard__brand">{c.brand}</span>
            <strong>•••• •••• •••• {c.last4}</strong>
            <span>
              {c.name} · Expires {c.exp}
            </span>

            <div className="flex items-center gap-1.5">
              <MasterDeleteButton
                size="xs"
                onClick={() => onRemoveCard(c.id)}
                title="Remove card"
                ariaLabel="Remove card"
              />
              <button
                type="button"
                className="sx-linkbtn"
                onClick={() => onRemoveCard(c.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        {cards.length === 0 && <p className="ac-note">No saved cards.</p>}
      </div>

      <button
        type="button"
        className="sx-linkbtn"
        onClick={onAddCard}
      >
        <Ico name="plus" size={14} /> Add a new card
      </button>
    </section>
  );
}
