import React, { createContext, useContext } from "react";

export const CartContext = createContext({
  subtotal: 0,
  discount: 0,
  voucher: 0,
  voucherApplied: false,
  voucherCode: "",
  voucherMessage: "",
  deliveryCharge: 0,
  total: 0,
  removeVoucher: () => {},
});

export function CartAmount({ kind = "total" }) {
  const ctx = useContext(CartContext);

  if (kind === "subtotal") {
    const val = ctx?.subtotal ?? 0;
    return <>₹{val.toLocaleString("en-IN")}</>;
  }

  if (kind === "discount") {
    const val = ctx?.discount ?? 0;
    return <>-₹{val.toLocaleString("en-IN")}</>;
  }

  if (kind === "voucher") {
    const val = ctx?.voucher ?? 0;
    return <>-₹{val.toLocaleString("en-IN")}</>;
  }

  if (kind === "delivery") {
    const val = ctx?.deliveryCharge ?? 0;
    return val === 0 ? <>Complimentary</> : <>₹{val.toLocaleString("en-IN")}</>;
  }

  // total
  const val = ctx?.total ?? 0;
  return <>₹{val.toLocaleString("en-IN")}</>;
}

export function AppliedVoucher({ children, className = "", id = "" }) {
  const ctx = useContext(CartContext);
  if (!ctx || !ctx.voucherApplied) {
    return null;
  }
  return (
    <div
      className={className}
      id={id}
      onClick={(e) => {
        if (e.target.closest('[data-cart-action="remove-voucher"]')) {
          ctx?.removeVoucher?.();
        }
      }}
    >
      {children}
    </div>
  );
}

export default { CartContext, CartAmount, AppliedVoucher };
