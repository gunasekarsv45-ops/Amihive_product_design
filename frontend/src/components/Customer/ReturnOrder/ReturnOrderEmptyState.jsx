import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiRotateCcw } from 'react-icons/fi';

export default function ReturnOrderEmptyState({ errorMessage, lookupId }) {
  const navigate = useNavigate();

  return (
    <div className="ac-panel py-16 text-center flex flex-col items-center justify-center bg-white rounded-3xl border border-[#E7E1D2] shadow-sm my-6">
      <div className="w-16 h-16 rounded-full bg-[#123B3A]/10 flex items-center justify-center text-[#123B3A] mb-4">
        <FiRotateCcw className="text-3xl" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#171B1B] mb-2">
        {errorMessage || 'No Return Information Available'}
      </h2>
      <p className="text-sm text-[#707776] max-w-md mb-6 px-4">
        {errorMessage
          ? errorMessage
          : lookupId
          ? `We couldn't find order details for #${lookupId}.`
          : 'Please select a valid order from your orders list.'}
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          className="sx-btn sx-btn--signal px-6 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider"
          onClick={() => navigate('/profile?tab=orders')}
        >
          Back to My Orders
        </button>
        <button
          type="button"
          className="sx-btn sx-btn--ghost px-6 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider"
          onClick={() => navigate('/products')}
        >
          Browse Catalogue
        </button>
      </div>
    </div>
  );
}
