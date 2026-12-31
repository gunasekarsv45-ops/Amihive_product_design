export const ordersCss = "";

export const getOrderStatusBadgeClass = (status = "") => {
  const s = String(status || "").toLowerCase().replace(/[\s_-]+/g, "");
  if (s === "paid" || s === "delivered") {
    return "bg-[#e6f6ec] text-[#0b6b1d]";
  }
  if (s === "pending" || s === "placed") {
    return "bg-[#fff0dd] text-[#fd661d]";
  }
  if (s === "processing" || s === "packed") {
    return "bg-[#e8f0fe] text-[#0056c3]";
  }
  if (s === "shipped" || s === "outfordelivery") {
    return "bg-[#f3e8ff] text-[#7d4ff2]";
  }
  if (s === "cancelled" || s === "refunded" || s === "failed") {
    return "bg-[#fde8e8] text-[#d32f2f]";
  }
  if (s === "returned") {
    return "bg-[#fee2e2] text-[#991b1b]";
  }
  return "bg-[#ededf8] text-[#191b23]";
};

export const formatRupees = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "₹0";
  const num = Number(val);
  return `₹${num.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  })}`;
};

export const ORDER_TABS = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
export const ORDER_STATUSES = ["Pending", "Placed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled", "Returned"];
export const SHIPPING_METHODS = ["Standard", "Express", "COD", "Same Day"];
export const PAYMENT_METHODS = ["Razorpay", "UPI", "Credit Card", "Net Banking", "Cash on Delivery", "COD"];
export const PAYMENT_STATUSES = ["Paid", "Pending", "Refunded", "Failed"];
