import React, { useState, useEffect } from 'react';
import { PanelHead } from '../Profile/AccountShared';
import CouponsRewardsCard from './CouponsRewardsCard';
import CouponsList from './CouponsList';
import couponService from '../../../services/Customer/couponService';
import profileService from '../../../services/Customer/profileService';

export default function CouponsContent({
  coupons: propCoupons,
  points: propPoints,
  toast,
  isLoading: propIsLoading,
}) {
  const [internalCoupons, setInternalCoupons] = useState([]);
  const [internalPoints, setInternalPoints] = useState(0);
  const [internalLoading, setInternalLoading] = useState(false);

  useEffect(() => {
    // If coupons were not provided by parent (e.g., when loaded in Profile.jsx tab=coupons)
    if (propCoupons === undefined) {
      setInternalLoading(true);
      const controller = new AbortController();

      couponService
        .getActiveOffers({ signal: controller.signal })
        .then((data) => {
          if (Array.isArray(data)) {
            setInternalCoupons(data);
          }
        })
        .catch((err) => {
          console.warn('Could not load offers:', err);
        })
        .finally(() => {
          setInternalLoading(false);
        });

      if (propPoints === undefined) {
        profileService
          .getProfile({ signal: controller.signal })
          .then((profile) => {
            if (profile) {
              setInternalPoints(profile.points ?? profile.rewardPoints ?? 0);
            }
          })
          .catch(() => {});
      }

      return () => {
        controller.abort();
      };
    }
  }, [propCoupons, propPoints]);

  const effectiveCoupons = propCoupons !== undefined ? propCoupons : internalCoupons;
  const effectivePoints = propPoints !== undefined ? propPoints : internalPoints;
  const effectiveLoading = propIsLoading !== undefined ? propIsLoading : internalLoading;

  const handleCopy = (code) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(code)
        .then(() => {
          if (toast) {
            toast(`Code ${code} copied to clipboard.`);
          }
        })
        .catch(() => {
          if (toast) {
            toast(`Code ${code} copied.`);
          }
        });
    } else {
      if (toast) {
        toast(`Code ${code} copied.`);
      }
    }
  };

  return (
    <>
      <PanelHead
        title="Coupons and rewards"
        text="Apply these codes at checkout."
      />

      {effectiveLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse pt-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-dashed border-gray-300 flex flex-col gap-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="h-5 w-28 rounded-md bg-gray-200" />
                <div className="h-6 w-20 rounded-full bg-gray-100" />
              </div>
              <div className="h-3.5 w-4/5 rounded bg-gray-100" />
              <div className="h-3.5 w-1/2 rounded bg-gray-100" />
              <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                <div className="h-8 w-28 rounded-lg bg-gray-100" />
                <div className="h-8 w-24 rounded-lg bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!effectiveLoading && (
        <>
          <CouponsRewardsCard points={effectivePoints} />
          <CouponsList coupons={effectiveCoupons} onCopy={handleCopy} />
        </>
      )}
    </>
  );
}
