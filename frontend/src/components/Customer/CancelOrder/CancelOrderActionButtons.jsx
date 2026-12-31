import React from 'react';
import { FiDownload } from 'react-icons/fi';

export default function CancelOrderActionButtons({
  isCancelledView,
  order,
  lookupId,
  selectedItems,
  isSubmitting,
  handleSubmitCancel,
  handleDownloadSlip,
  navigate,
}) {
  const selectedCount = selectedItems?.size || 0;
  const isZeroSelected = !isCancelledView && selectedCount === 0;

  return (
    <div className="ac-order__foot flex-wrap gap-2.5 sm:gap-3">
      {isCancelledView ? (
        <>
          <button
            type="button"
            onClick={handleDownloadSlip}
            className="sx-btn sx-btn--signal sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            <FiDownload className="mr-1.5" />
            Download Cancellation Receipt
          </button>
          <button
            type="button"
            onClick={() => navigate(`/track/${lookupId || order.id}`)}
            className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            Order details
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile?tab=orders')}
            className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            Back to My Orders
          </button>
          <button
            type="button"
            onClick={() => navigate('/help')}
            className="sx-btn sx-btn--line sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            Contact Vault Concierge
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            disabled={isSubmitting || isZeroSelected}
            onClick={handleSubmitCancel}
            className={`sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider cursor-pointer w-full sm:w-auto justify-center text-center !bg-[#B3261E] hover:!bg-[#991B1B] !text-white ${
              isZeroSelected ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting
              ? 'Cancelling Selected...'
              : isZeroSelected
              ? 'Select at least 1 product'
              : `Confirm Cancellation (${selectedCount} product${selectedCount === 1 ? '' : 's'})`}
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile?tab=orders')}
            className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            Keep My Order (Don't Cancel)
          </button>
        </>
      )}
    </div>
  );
}
