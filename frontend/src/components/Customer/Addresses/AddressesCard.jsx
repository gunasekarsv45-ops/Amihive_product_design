import React from 'react';
import MasterDeleteButton from '../Universal/MasterDeleteButton';
import { Ico } from '../Profile/AccountShared';

export default function AddressesCard({
  address,
  onEdit,
  onRemove,
  onMakeDefault,
}) {
  const isDefault = Boolean(address.isDefault ?? address.defaultAddress);
  const typeLabel =
    String(address.type || address.addressType || 'HOME').toUpperCase() === 'WORK'
      ? 'Work'
      : 'Home';
  const name = address.name || address.fullName || 'Customer';
  const line =
    address.line || [address.address, address.addressLine2].filter(Boolean).join(', ');
  const phone = address.phone || address.mobile || '';
  const location = [address.city, address.state].filter(Boolean).join(', ');
  const pincode = address.pincode ? ` – ${address.pincode}` : '';

  return (
    <article className={`ac-addr ${isDefault ? 'is-default' : ''}`}>
      <header>
        <span className="ac-badge ac-badge--type">{typeLabel}</span>
        {isDefault && <span className="ac-badge ac-badge--delivered">Default</span>}
      </header>

      <strong>{name}</strong>
      <p>
        {line}{location ? `, ${location}` : ''}{pincode}
      </p>
      {phone && <span>Mobile: {phone}</span>}

      <footer>
        <button type="button" className="sx-linkbtn" onClick={() => onEdit(address)}>
          <Ico name="edit" size={14} /> Edit
        </button>

        <div className="flex items-center gap-1.5">
          <MasterDeleteButton
            size="xs"
            onClick={() => onRemove(address.id)}
            title="Remove address"
            ariaLabel="Remove address"
          />
          <button type="button" className="sx-linkbtn" onClick={() => onRemove(address.id)}>
            Remove
          </button>
        </div>

        {!isDefault && (
          <button type="button" className="sx-linkbtn" onClick={() => onMakeDefault(address.id)}>
            Set as default
          </button>
        )}
      </footer>
    </article>
  );
}
