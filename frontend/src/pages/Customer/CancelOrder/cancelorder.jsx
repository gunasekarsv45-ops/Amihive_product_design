import React from 'react';
import {
  CancelOrderHeader,
  CancelOrderFooter,
  CancelOrderPageContent,
  CANCEL_REASONS,
  CANCEL_STEPS,
  CANCEL_REFUND_STEPS,
} from '../../../components/Customer/CancelOrder';

export { CANCEL_REASONS, CANCEL_STEPS, CANCEL_REFUND_STEPS };

export default function CancelOrder({ orderId: propOrderId }) {
  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      <CancelOrderHeader />
      <CancelOrderPageContent orderId={propOrderId} />
      <CancelOrderFooter />
    </div>
  );
}
