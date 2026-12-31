export const CANCEL_REASONS = [
  'Ordered by mistake / Created duplicate order',
  'Found better price or product elsewhere',
  'Need to change delivery address or phone number',
  'Delivery time is too long / urgent requirement',
  'Incorrect variant, color, or quantity selected',
  'Payment or billing issue',
  'Changed my mind / No longer required',
  'Other reason',
];

export const CANCEL_STEPS = [
  { label: 'Cancellation Requested', desc: 'Request registered' },
  { label: 'Order Cancelled', desc: 'Processing halted at atelier' },
  { label: 'Refund Initiated', desc: 'Settlement sent to payment partner' },
  { label: 'Refund Credited', desc: 'Credited to source account' },
];

export const CANCEL_REFUND_STEPS = [
  'Cancellation Confirmed',
  'Refund Initiated',
  'Bank Processing',
  'Refund Credited',
];
