import React from 'react';

export default function CouponsRewardsCard({
  points = 0,
  description,
  progressPercent,
}) {
  const numericPoints = Number(points) || 0;
  const displayPoints = numericPoints.toLocaleString('en-IN');
  const targetPoints = 2000;
  const calculatedPercent = Math.min(100, Math.round((numericPoints / targetPoints) * 100));
  const effectivePercent = typeof progressPercent === 'number' ? progressPercent : calculatedPercent;

  const effectiveDescription =
    description ||
    (numericPoints > 0
      ? `${(targetPoints - numericPoints).toLocaleString('en-IN')} more points to reach Gold membership.`
      : 'Earn points on your timepiece orders to unlock Gold tier benefits.');

  return (
    <section className="ac-card ac-points">
      <div>
        <span>Amihive points</span>
        <strong>{displayPoints}</strong>
        <p>{effectiveDescription}</p>
      </div>

      <div
        className="ac-points__bar"
        aria-label={`${effectivePercent}% of the way to Gold`}
      >
        <i style={{ width: `${effectivePercent}%` }} />
      </div>
    </section>
  );
}
