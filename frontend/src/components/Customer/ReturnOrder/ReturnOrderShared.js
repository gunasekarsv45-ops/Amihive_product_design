export const RETURN_REASONS = [
  'Size / Fit issue (case diameter or strap length)',
  'Defective / Not functioning properly',
  'Different from images or description',
  'Arrived damaged or compromised coffret',
  'Changed mind / Buyer remorse',
  'Incorrect item received',
];

export const RETURN_STEPS = [
  { label: 'Return Requested', desc: 'Reverse request registered' },
  { label: 'Pickup Scheduled', desc: 'Armored courier assigned' },
  { label: 'Courier Pickup', desc: 'Parcel collected at doorstep' },
  { label: 'Atelier Verification', desc: 'Quality & movement inspection' },
  { label: 'Refund Credited', desc: 'Settlement transferred' },
];

export const REFUND_STEPS = [
  'Return Requested',
  'Item Picked Up',
  'Quality Verified',
  'Refund Credited',
];
