import React, { useState } from "react";
import { FiSave, FiAlertCircle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import {
  DISCOUNT_TYPE_OPTIONS,
  AUDIENCE_OPTIONS,
  COUPON_MODAL_STATUS_OPTIONS,
} from "./CouponsShared";

export default function CouponModalForm({
  modal,
  onSave,
  onClose,
  updating = false,
}) {
  const initialCoupon = modal?.coupon;

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const [code, setCode] = useState(initialCoupon?.code || "");
  const [name, setName] = useState(initialCoupon?.name || "");
  const [discountType, setDiscountType] = useState(
    initialCoupon?.type || "Percentage"
  );
  const [discountValue, setDiscountValue] = useState(
    initialCoupon?.discountValue != null ? initialCoupon.discountValue : ""
  );
  const [minOrder, setMinOrder] = useState(
    initialCoupon?.minOrder != null ? initialCoupon.minOrder : ""
  );
  const [limit, setLimit] = useState(
    initialCoupon?.limit != null ? initialCoupon.limit : ""
  );
  const [start, setStart] = useState(initialCoupon?.start || todayFormatted);
  const [end, setEnd] = useState(initialCoupon?.end || todayFormatted);
  const [audience, setAudience] = useState(
    initialCoupon?.audience || "All Customers"
  );
  const [status, setStatus] = useState(
    initialCoupon?.status === "Paused" ? "Paused" : "Active"
  );
  const [description, setDescription] = useState(
    initialCoupon?.description || ""
  );
  const [formError, setFormError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setFormError("Coupon code is required.");
      return;
    }

    const cleanName = name.trim();
    if (!cleanName) {
      setFormError("Coupon name is required.");
      return;
    }

    const numDiscountValue = Number(discountValue || 0);
    if (discountType === "Percentage") {
      if (numDiscountValue <= 0 || numDiscountValue > 100) {
        setFormError("Percentage discount must be between 1 and 100.");
        return;
      }
    } else if (discountType === "Fixed") {
      if (numDiscountValue <= 0) {
        setFormError("Fixed discount value must be greater than 0.");
        return;
      }
    }

    if (!start || start === "Select start date") {
      setFormError("Start date is required.");
      return;
    }

    if (!end || end === "Select expiration date") {
      setFormError("End date is required.");
      return;
    }

    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();

    if (isNaN(startTime)) {
      setFormError("Please select a valid start date.");
      return;
    }

    if (isNaN(endTime)) {
      setFormError("Please select a valid end date.");
      return;
    }

    if (endTime < startTime) {
      setFormError("End date must be after or equal to start date.");
      return;
    }

    let discount;
    if (discountType === "Percentage") discount = `${numDiscountValue}% OFF`;
    else if (discountType === "Fixed") discount = `₹${numDiscountValue} OFF`;
    else discount = "Free Shipping";

    onSave(
      {
        ...(initialCoupon || {}),
        id: initialCoupon?.id,
        code: cleanCode,
        name: cleanName,
        type: discountType,
        discount,
        discountValue: discountType === "Shipping" ? 0 : numDiscountValue,
        minOrder: Number(minOrder || 0),
        used: initialCoupon?.used || 0,
        limit: limit === "" || limit == null ? null : Number(limit),
        start: start || todayFormatted,
        end: end || todayFormatted,
        rawStart: initialCoupon?.rawStart,
        rawEnd: initialCoupon?.rawEnd,
        status,
        description: description.trim(),
        audience,
        productId: initialCoupon?.productId ?? null,
      },
      (err) => {
        if (err) {
          setFormError(err.message || "Failed to save coupon.");
        }
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {formError && (
        <div className="mb-3.5 p-2.5 rounded-lg bg-[#ffe8e9] border border-[#ffd4d6] text-[#e5484d] text-xs font-bold flex items-center gap-2">
          <FiAlertCircle className="shrink-0 text-sm" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 max-md:grid-cols-1 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Coupon Code *</label>
          <input
            name="code"
            value={code}
            maxLength={255}
            onChange={(e) => {
              setCode(e.target.value);
              setFormError("");
            }}
            placeholder="e.g. WELCOME20"
            className="h-[38px] border border-[#c2c6d5] rounded-lg px-2.5 text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors uppercase"
            required
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Coupon Name / Title *</label>
          <input
            name="name"
            value={name}
            maxLength={255}
            onChange={(e) => {
              setName(e.target.value);
              setFormError("");
            }}
            placeholder="e.g. Flat ₹100 Off"
            className="h-[38px] border border-[#c2c6d5] rounded-lg px-2.5 text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors"
            required
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Discount Type *</label>
          <MasterDropdown
            options={DISCOUNT_TYPE_OPTIONS}
            value={discountType}
            onChange={(val) => {
              setDiscountType(val);
              if (val === "Shipping") setDiscountValue(0);
            }}
            style={{ width: "100%" }}
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">
            Discount Value {discountType === "Percentage" ? "(%)" : "(₹)"} *
          </label>
          <input
            name="discountValue"
            type="number"
            min={discountType === "Percentage" ? "1" : "0"}
            max={discountType === "Percentage" ? "100" : undefined}
            step="any"
            value={discountValue}
            onChange={(e) => {
              setDiscountValue(e.target.value);
              setFormError("");
            }}
            placeholder={discountType === "Percentage" ? "20" : "100"}
            className="h-[38px] border border-[#c2c6d5] rounded-lg px-2.5 text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors"
            disabled={discountType === "Shipping" || updating}
            required={discountType !== "Shipping"}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Min. Order Amount (₹)</label>
          <input
            name="minOrder"
            type="number"
            min="0"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            placeholder="e.g. 999"
            className="h-[38px] border border-[#c2c6d5] rounded-lg px-2.5 text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors"
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Total Usage Limit</label>
          <input
            name="limit"
            type="number"
            min="0"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="Leave empty for unlimited"
            className="h-[38px] border border-[#c2c6d5] rounded-lg px-2.5 text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors"
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Start Date *</label>
          <MasterDatePicker
            singleDate
            value={start}
            onChange={(v) => {
              setStart(v);
              setFormError("");
            }}
            placeholder="Select start date"
            className="w-full"
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">End Date *</label>
          <MasterDatePicker
            singleDate
            value={end}
            onChange={(v) => {
              setEnd(v);
              setFormError("");
            }}
            placeholder="Select expiration date"
            className="w-full"
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Target Audience</label>
          <MasterDropdown
            options={AUDIENCE_OPTIONS}
            value={audience}
            onChange={setAudience}
            style={{ width: "100%" }}
            disabled={updating}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Status</label>
          <MasterDropdown
            options={COUPON_MODAL_STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            style={{ width: "100%" }}
            disabled={updating}
          />
        </div>

        <div className="col-span-2 max-md:col-span-1 flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#47516b]">Description / Notes</label>
          <textarea
            name="description"
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Internal or customer-facing details..."
            className="p-2 border border-[#c2c6d5] rounded-lg text-xs font-semibold text-[#191b23] outline-none bg-white focus:border-[#fd661d] transition-colors resize-none"
            disabled={updating}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-[#ededf8] mt-4">
        <button
          type="button"
          className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] cursor-pointer hover:bg-[#ededf8] transition-colors"
          onClick={onClose}
          disabled={updating}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={updating}
          className="h-[38px] px-5 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold cursor-pointer hover:bg-[#e05512] flex items-center gap-1.5 transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.22)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <FiSave size={14} /> {updating ? "Saving..." : "Save Coupon"}
        </button>
      </div>
    </form>
  );
}
