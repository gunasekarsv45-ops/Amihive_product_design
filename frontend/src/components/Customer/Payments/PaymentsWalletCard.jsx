import React from 'react';

export default function PaymentsWalletCard({
  giftCode,
  onChangeGiftCode,
  onRedeem,
  balance = '₹0',
}) {
  return (
    <div className="ac-wallet">
      <div>
        <span>Gift card balance</span>
        <strong>{balance}</strong>
      </div>

      <div className="ac-wallet__redeem">
        <input
          className="ac-input"
          placeholder="Enter gift card code"
          value={giftCode}
          onChange={(e) => onChangeGiftCode(e.target.value.toUpperCase())}
          aria-label="Gift card code"
        />

        <button
          type="button"
          className="sx-btn sx-btn--signal sx-btn--sm"
          onClick={onRedeem}
        >
          Redeem
        </button>
      </div>
    </div>
  );
}
