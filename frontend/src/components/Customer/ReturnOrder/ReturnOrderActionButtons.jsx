import React from 'react';
import { FiDownload } from 'react-icons/fi';

export default function ReturnOrderActionButtons({
  isReturnStatusView,
  order,
  lookupId,
  isSubmitting,
  handleSubmitReturn,
  handleDownloadSlip,
  navigate,
}) {
  return (
    <div className="ac-order__foot flex-wrap gap-2.5 sm:gap-3">
      {isReturnStatusView ? (
        <>
          <button
            type="button"
            onClick={handleDownloadSlip}
            className="sx-btn sx-btn--signal sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            <FiDownload className="mr-1.5" />
            Download Return Consignment Slip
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
            disabled={isSubmitting}
            onClick={handleSubmitReturn}
            className="sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            {isSubmitting ? 'Submitting Return...' : 'Confirm Return Request'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile?tab=orders')}
            className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer w-full sm:w-auto justify-center text-center"
          >
            Cancel & Return to Orders
          </button>
        </>
      )}
    </div>
  );
}
