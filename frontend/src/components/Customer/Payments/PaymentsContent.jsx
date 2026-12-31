import React, { useState, useEffect, useCallback } from 'react';
import { FiCreditCard, FiX } from 'react-icons/fi';
import { PanelHead, Ico, formatPrice } from '../Profile/AccountShared';
import PaymentsWalletCard from './PaymentsWalletCard';
import PaymentsSavedCards from './PaymentsSavedCards';
import PaymentsSavedUpi from './PaymentsSavedUpi';
import paymentService from '../../../services/Customer/paymentService';

export default function PaymentsContent({
  initialCards = [],
  initialUpis = [],
  balance: propBalance,
  toast,
}) {
  const [cards, setCards] = useState(Array.isArray(initialCards) ? initialCards : []);
  const [upis, setUpis] = useState(Array.isArray(initialUpis) ? initialUpis : []);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const [upi, setUpi] = useState('');
  const [upiErr, setUpiErr] = useState('');
  const [gift, setGift] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);

  // New Card Modal State
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardBrand, setCardBrand] = useState('Visa');
  const [cardErr, setCardErr] = useState('');
  const [isSavingCard, setIsSavingCard] = useState(false);

  /**
   * Load wallet balance, saved cards, and saved UPIs using .then(), .catch(), .finally()
   */
  const loadPaymentData = useCallback(() => {
    setLoading(true);

    Promise.all([
      paymentService.getSavedCards(),
      paymentService.getSavedUpis(),
      paymentService.getWalletBalance(),
    ])
      .then(([savedCards, savedUpis, balance]) => {
        if (Array.isArray(savedCards)) setCards(savedCards);
        if (Array.isArray(savedUpis)) setUpis(savedUpis);
        if (typeof balance === 'number') setWalletBalance(balance);
      })
      .catch((err) => {
        if (toast) toast(err?.message || 'Could not load payment information.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [toast]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  /**
   * Add UPI ID via paymentService using .then(), .catch(), .finally()
   */
  const addUpi = () => {
    if (!upi.trim()) {
      setUpiErr('Please enter a UPI ID.');
      return;
    }

    paymentService
      .saveUpi(upi)
      .then((savedId) => {
        setUpi('');
        setUpiErr('');
        if (toast) toast(`UPI ID "${savedId}" saved successfully.`);
        loadPaymentData();
      })
      .catch((err) => {
        setUpiErr(err?.message || 'Enter a valid UPI ID (e.g. name@bank).');
      })
      .finally(() => {
        // save upi complete
      });
  };

  /**
   * Remove UPI ID via paymentService using .then(), .catch(), .finally()
   */
  const removeUpi = (u) => {
    paymentService
      .removeUpi(u)
      .then(() => {
        if (toast) toast('UPI ID removed.');
        loadPaymentData();
      })
      .catch((err) => {
        if (toast) toast(err?.message || 'Failed to remove UPI ID.');
      })
      .finally(() => {
        // remove upi complete
      });
  };

  /**
   * Add Card via paymentService using .then(), .catch(), .finally()
   */
  const handleSaveCard = (e) => {
    e.preventDefault();
    const cleanNum = cardNumber.replace(/\D/g, '');
    if (cleanNum.length < 15) {
      setCardErr('Please enter a valid 15 or 16 digit card number.');
      return;
    }
    if (!cardHolder.trim()) {
      setCardErr('Please enter cardholder name.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExp.trim())) {
      setCardErr('Enter expiry in MM/YY format.');
      return;
    }

    setIsSavingCard(true);
    const newCard = {
      brand: cardBrand,
      last4: cleanNum.slice(-4),
      name: cardHolder.trim(),
      exp: cardExp.trim(),
    };

    paymentService
      .saveCard(newCard)
      .then(() => {
        if (toast) toast('Payment card added securely.');
        setShowAddCardModal(false);
        setCardHolder('');
        setCardNumber('');
        setCardExp('');
        setCardErr('');
        loadPaymentData();
      })
      .catch((err) => {
        setCardErr(err?.message || 'Failed to save card. Please verify details.');
      })
      .finally(() => {
        setIsSavingCard(false);
      });
  };

  /**
   * Remove Card via paymentService using .then(), .catch(), .finally()
   */
  const removeCard = (id) => {
    paymentService
      .removeCard(id)
      .then(() => {
        if (toast) toast('Card removed.');
        loadPaymentData();
      })
      .catch((err) => {
        if (toast) toast(err?.message || 'Failed to remove card.');
      })
      .finally(() => {
        // remove card complete
      });
  };

  /**
   * Redeem Gift Card via paymentService using .then(), .catch(), .finally()
   */
  const redeem = () => {
    if (!gift.trim()) {
      if (toast) toast('Enter a valid gift card code.');
      return;
    }

    setIsRedeeming(true);
    paymentService
      .redeemGiftCard(gift)
      .then((res) => {
        setGift('');
        if (toast) {
          toast(`Success! ₹${formatPrice(res.credited)} credited to your wallet balance.`);
        }
        loadPaymentData();
      })
      .catch((err) => {
        if (toast) toast(err?.message || 'Invalid or expired gift card code.');
      })
      .finally(() => {
        setIsRedeeming(false);
      });
  };

  const formattedBalance = `₹${formatPrice(propBalance != null ? propBalance : walletBalance)}`;

  return (
    <>
      <PanelHead
        title="Payments and wallet"
        text="Saved payment methods make checkout quicker. Card numbers are encrypted and PCI-compliant."
      />

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse pt-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-gray-200 flex flex-col gap-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="h-6 w-12 rounded bg-gray-200" />
                <div className="h-5 w-20 rounded-full bg-gray-100" />
              </div>
              <div className="h-4 w-40 rounded bg-gray-200 my-2" />
              <div className="h-3 w-28 rounded bg-gray-100" />
              <div className="pt-3 border-t border-gray-100 flex justify-end">
                <div className="h-8 w-20 rounded-lg bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <>
          <PaymentsWalletCard
            giftCode={gift}
            onChangeGiftCode={setGift}
            onRedeem={redeem}
            balance={formattedBalance}
            isRedeeming={isRedeeming}
          />

          <PaymentsSavedCards
            cards={cards}
            onRemoveCard={removeCard}
            onAddCard={() => {
              setCardErr('');
              setShowAddCardModal(true);
            }}
          />

          <PaymentsSavedUpi
            upis={upis}
            onRemoveUpi={removeUpi}
            upiInput={upi}
            onChangeUpi={(val) => {
              setUpi(val);
              if (upiErr) setUpiErr('');
            }}
            onAddUpi={addUpi}
            upiErr={upiErr}
          />
        </>
      )}

      {/* Add New Card Dialog Modal (Checkout Page Modal Style) */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Dark backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowAddCardModal(false)}
            aria-hidden="true"
          />

          {/* Modal Container */}
          <div
            className="relative bg-white w-full sm:max-w-md pointer-events-auto flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-gray-100 max-h-[92dvh] z-10 animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Header matching checkout modal */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#E2F0EA] text-[#123B3A]">
                  <FiCreditCard className="text-sm stroke-[2.5]" />
                </div>
                <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase">
                  Add New Card
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCardModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <FiX className="text-base" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveCard} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 bg-[#FAF9F6]">
                {cardErr && (
                  <div className="p-3 rounded-xl bg-[#B3261E]/10 border border-[#B3261E]/20 text-[#B3261E] text-xs font-semibold">
                    {cardErr}
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    Card brand
                  </label>
                  <select
                    className="w-full h-11 px-3 text-xs sm:text-sm bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A] transition-colors cursor-pointer"
                    value={cardBrand}
                    onChange={(e) => setCardBrand(e.target.value)}
                  >
                    <option value="Visa">Visa</option>
                    <option value="Mastercard">Mastercard</option>
                    <option value="RuPay">RuPay</option>
                    <option value="Amex">American Express</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    Cardholder name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sudeep Patel"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A] transition-colors placeholder:text-gray-400"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    Card number
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A] transition-colors placeholder:text-gray-400 font-mono"
                    value={cardNumber}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 16);
                      setCardNumber(v.replace(/(.{4})/g, '$1 ').trim());
                    }}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A] transition-colors placeholder:text-gray-400 font-mono"
                    value={cardExp}
                    onChange={(e) => {
                      let v = e.target.value.replace(/[^\d/]/g, '');
                      if (v.length === 2 && !v.includes('/')) v = v + '/';
                      setCardExp(v.slice(0, 5));
                    }}
                  />
                </div>
              </div>

              {/* Bottom CTA Bar matching checkout modal */}
              <div className="p-4 border-t border-gray-100 bg-white flex items-center gap-2.5">
                <button
                  type="button"
                  className="flex-1 h-11 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors uppercase tracking-wider"
                  onClick={() => setShowAddCardModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl text-xs font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] disabled:opacity-60 cursor-pointer shadow-md transition-colors flex items-center justify-center gap-2 uppercase tracking-wider"
                  disabled={isSavingCard}
                >
                  {isSavingCard ? 'Saving…' : 'Save card securely'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
