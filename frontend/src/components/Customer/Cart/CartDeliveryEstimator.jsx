import React, { useState } from "react";
import { FiLoader } from "react-icons/fi";

export default function CartDeliveryEstimator({ className = "" }) {
  const [pincode, setPincode] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [verifiedCode, setVerifiedCode] = useState("");

  const handleVerify = (e) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!clean || isChecking) return;

    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      if (clean.length === 6 && /^\d{6}$/.test(clean)) {
        setIsError(false);
        setVerifiedCode(clean);
        setStatusMsg(`Postal Code ${clean} Verified: Insured Armored Delivery within 2-4 business days.`);
      } else {
        setIsError(true);
        setStatusMsg("Please enter a valid 6-digit postal code.");
      }
    }, 350);
  };

  return (
    <div className={`mt-5 pt-4 border-t border-gray-100 ${className}`}>
      <label className="font-label-sm text-label-sm uppercase tracking-wider text-gray-400 font-bold block mb-1">
        <span className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-secondary text-[16px]">
            local_shipping
          </span>
          <span>Delivery &amp; Logistics Routing</span>
        </span>
      </label>
      <p className="font-body-sm text-xs text-gray-400 leading-relaxed mb-2">
        Enter your 6-digit postal code to calculate insured armored escort delivery timelines.
      </p>

      <form onSubmit={handleVerify} className="flex items-center gap-2">
        <input
          value={pincode}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 6);
            setPincode(val);
            if (statusMsg) setStatusMsg("");
          }}
          className="flex-1 bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-lg font-label-md text-label-md text-primary uppercase placeholder:normal-case placeholder:text-gray-400 focus:outline-none focus:border-secondary disabled:opacity-50"
          maxLength={6}
          placeholder={verifiedCode ? `Verified: ${verifiedCode}` : "Enter 6-Digit Pincode"}
          type="text"
          disabled={isChecking}
        />
        <button
          type="submit"
          disabled={isChecking || !pincode.trim()}
          className="px-6 py-2.5 bg-primary text-white rounded-full font-label-sm text-label-sm uppercase tracking-wider font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
        >
          {isChecking ? (
            <>
              <FiLoader className="animate-spin text-sm" />
              <span>Applying</span>
            </>
          ) : (
            <span>Apply</span>
          )}
        </button>
      </form>

      {statusMsg && (
        <p
          className={`text-xs font-mono mt-1.5 flex items-start gap-1 leading-normal ${
            isError ? "text-error" : "text-secondary font-semibold"
          }`}
        >
          <span className="material-symbols-outlined text-[14px] shrink-0 mt-0.5">
            {isError ? "error" : "check_circle"}
          </span>
          <span>{statusMsg}</span>
        </p>
      )}
    </div>
  );
}
