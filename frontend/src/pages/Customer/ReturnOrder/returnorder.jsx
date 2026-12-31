import React from 'react';
import {
  ReturnOrderHeader,
  ReturnOrderFooter,
  ReturnOrderPageContent,
  RETURN_REASONS,
  RETURN_STEPS,
  REFUND_STEPS,
} from '../../../components/Customer/ReturnOrder';

export { RETURN_REASONS, RETURN_STEPS, REFUND_STEPS };

export default function ReturnOrder({ orderId: propOrderId }) {
  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      <ReturnOrderHeader />
      <ReturnOrderPageContent orderId={propOrderId} />
      <ReturnOrderFooter />
    </div>
  );
}
