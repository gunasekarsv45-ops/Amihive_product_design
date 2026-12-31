import React, { useRef, useState } from "react";
import { FiPlus, FiChevronRight, FiTruck } from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";

export default function CheckoutStepAddress() {
  const {
    savedAddresses,
    selectedAddress,
    setSelectedAddress,
    addNewAddress,
    isSavingAddress,
    goToPayment,
  } = useCheckoutFlow();

  const [adding, setAdding] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [newAddr, setNewAddr] = useState({
    fullName: "",
    phone: "",
    streetAddress: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    type: "HOME",
  });

  const formRef = useRef(null);
  // true when the bottom "Deliver to this address" button triggered the save,
  // so we continue to the Payment step after the address is saved
  const proceedRef = useRef(false);

  const resetForm = () => {
    setNewAddr({
      fullName: "",
      phone: "",
      streetAddress: "",
      landmark: "",
      city: "",
      state: "",
      pincode: "",
      type: "HOME",
    });
  };

  const handleCreateAddress = (e) => {
    e.preventDefault();

    const proceed = proceedRef.current;
    proceedRef.current = false;

    if (!newAddr.fullName || !newAddr.streetAddress) return;

    setSaveError("");

    // Saves to POST /api/addresses (shows up in Manage Address too),
    // adds it to the list and selects it with its real database id
    addNewAddress(
      newAddr,
      () => {
        setAdding(false);
        resetForm();
        if (proceed) goToPayment();
      },
      (msg) => setSaveError(msg)
    ).catch(() => {});
  };

  const handleSelectSaved = (addr) => {
    // Choosing a saved address closes the new-address form
    // (typed values are kept in state if the form is reopened)
    setAdding(false);
    setSaveError("");
    setSelectedAddress(addr);
  };

  const handleBottomCta = () => {
    if (adding) {
      // Form is open: validate + save the new address, then go to payment
      const form = formRef.current;
      if (!form) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      proceedRef.current = true;
      form.requestSubmit();
      return;
    }

    goToPayment();
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        <div>
          <h3 className="text-base font-extrabold text-[#171B1B]">Deliver to</h3>
          <p className="text-xs text-[#707776]">Choose or add a delivery address</p>
        </div>

        {/* Saved Addresses List */}
        <div className="space-y-3">
          {savedAddresses.length === 0 && !adding && (
            <div className="p-6 bg-white rounded-2xl border border-gray-200 text-center space-y-1">
              <p className="text-xs font-semibold text-[#171B1B]">No saved addresses found</p>
              <p className="text-[11px] text-[#707776]">Please add a delivery destination below to continue.</p>
            </div>
          )}
          {savedAddresses.map((addr) => {
            // While the new-address form is open, no saved card is active
            const isSelected = !adding && selectedAddress?.id === addr.id;
            const isHome =
              String(addr.addressType || addr.type || "").toUpperCase() === "HOME";
            return (
              <div
                key={addr.id}
                onClick={() => handleSelectSaved(addr)}
                className={`rounded-2xl p-4 cursor-pointer transition-all border ${
                  isSelected
                    ? "border-[#123B3A] bg-white ring-1 ring-[#123B3A]/10 shadow-sm"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Radio button */}
                  <div
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "border-[#123B3A]" : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#123B3A]" />
                    )}
                  </div>

                  {/* Address Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#171B1B]">{addr.name}</span>
                      {isHome ? (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#E2F0EA] text-[#123B3A] uppercase tracking-wide">
                          HOME
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#E2ECEF] text-[#2D5A68] uppercase tracking-wide">
                          WORK
                        </span>
                      )}
                      {addr.default && (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#F6EEDF] text-[#B89355]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#707776] mt-1 leading-relaxed">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                      {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs text-[#707776] mt-0.5 font-mono">{addr.phone}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Address Button or Form */}
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="w-full border border-dashed border-gray-300 hover:border-[#123B3A]/60 rounded-2xl p-4 flex items-center justify-start gap-2.5 text-xs font-semibold text-[#171B1B] hover:bg-white bg-white/60 cursor-pointer transition-colors"
          >
            <FiPlus className="text-base text-[#123B3A]" />
            <span>Add a new address</span>
          </button>
        ) : (
          <div className="border border-gray-200 rounded-2xl p-4 sm:p-5 bg-white shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-[#171B1B]">New Address</h4>
            <form ref={formRef} onSubmit={handleCreateAddress} className="space-y-2.5">
              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={newAddr.streetAddress}
                  onChange={(e) => setNewAddr((p) => ({ ...p, streetAddress: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">Area / Landmark</label>
                <input
                  type="text"
                  placeholder="Area / Landmark"
                  value={newAddr.landmark}
                  onChange={(e) => setNewAddr((p) => ({ ...p, landmark: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">City</label>
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">State</label>
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={newAddr.state}
                    onChange={(e) => setNewAddr((p) => ({ ...p, state: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  placeholder="PIN Code"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setNewAddr((p) => ({ ...p, type: "HOME" }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    newAddr.type === "HOME"
                      ? "border-[#123B3A] bg-[#E2F0EA] text-[#123B3A]"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  HOME
                </button>
                <button
                  type="button"
                  onClick={() => setNewAddr((p) => ({ ...p, type: "WORK" }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    newAddr.type === "WORK"
                      ? "border-[#123B3A] bg-[#E2ECEF] text-[#2D5A68]"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  WORK
                </button>
              </div>

              {/* Only appears if saving fails (e.g. invalid pincode / mobile) */}
              {saveError && (
                <p className="text-[11px] text-red-600 font-medium">{saveError}</p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdding(false);
                    setSaveError("");
                  }}
                  className="flex-1 h-10 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddress}
                  className="flex-1 h-10 rounded-xl text-xs font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] disabled:opacity-60 cursor-pointer shadow-sm"
                >
                  {isSavingAddress ? "Saving…" : "Use this address"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Free Express Delivery Banner */}
        <div className="rounded-2xl p-4 bg-[#F0F7F4] border border-[#E0EFE8] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#E0EFE8] flex items-center justify-center text-[#34745F] shrink-0">
            <FiTruck className="text-xl" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#171B1B] block">Free Express Delivery</span>
            <span className="text-[11px] text-[#707776]">
              Complimentary insured express transit — 48h dispatch
            </span>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <button
          type="button"
          onClick={handleBottomCta}
          disabled={isSavingAddress}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
        >
          <span>Deliver to this address</span>
          <FiChevronRight className="text-sm" />
        </button>
      </div>
    </div>
  );
}