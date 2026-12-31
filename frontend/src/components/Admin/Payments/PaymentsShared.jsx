import React from "react";
import {
  FiUsers,
  FiCheckCircle,
  FiRefreshCw,
  FiCreditCard,
  FiDollarSign,
  FiAlertCircle,
  FiSmartphone,
  FiHome,
  FiPocket,
} from "react-icons/fi";

export const paymentsCss = "";

export const initialPayments = [];

export const paymentMethods = [];

export const gateways = [];

export const recentTransactions = [];

export function methodIcon(method) {
  if (method === "UPI") return FiSmartphone;
  if (method === "Card") return FiCreditCard;
  if (method === "Net Banking") return FiHome;
  return FiPocket;
}

export function methodClass(method) {
  if (method === "UPI") return "method-upi";
  if (method === "Card") return "method-card";
  if (method === "Net Banking") return "method-bank";
  return "method-wallet";
}

export function gatewayKind(gateway) {
  const v = (gateway || "").toLowerCase();
  if (v.includes("upi")) return "upi";
  if (v.includes("paytm")) return "paytm";
  if (v.includes("visa") || v.includes("8888") || v.includes("card")) return "card";
  return "";
}

export function gatewayLabel(gateway) {
  if (gateway === "Razorpay") return "RZ";
  if (gateway === "UPI") return "UPI";
  if (gateway === "Paytm") return "P";
  if ((gateway || "").includes("VISA")) return "VISA";
  if ((gateway || "").includes("8888")) return "MC";
  if (gateway === "Net Banking") return "NB";
  return "PG";
}

export const PAYMENTS_KPIS = [
  ["Total Payments", "0", null, null, "purple", FiUsers],
  ["Successful Payments", "0", null, null, "success", FiCheckCircle],
  ["Refunds", "0", null, null, "warning", FiRefreshCw],
  ["Total Amount", "₹0", null, null, "trust", FiCreditCard],
  ["Avg. Transaction Value", "₹0", null, null, "trust", FiDollarSign],
  ["Payment Failure Rate", "0.0%", null, null, "danger", FiAlertCircle],
];

export const PAYMENTS_TABS = [
  ["All Payments", 0],
  ["Successful", 0],
  ["Pending", 0],
  ["Failed", 0],
  ["Refunded", 0],
  ["Chargeback", 0],
];

export const STATUS_FILTER_OPTIONS = [
  { value: "All Statuses", label: "All Statuses" },
  "Success",
  "Pending",
  "Failed",
  "Refunded",
  "Chargeback",
];

export const METHOD_FILTER_OPTIONS = [
  { value: "All Methods", label: "All Methods" },
  "UPI",
  "Card",
  "Net Banking",
  "Wallet",
];

export const GATEWAY_FILTER_OPTIONS = [
  { value: "All Gateways", label: "All Gateways" },
  "Razorpay",
  "UPI",
  "Paytm",
  "Net Banking",
  "Stripe",
];

export const REFUND_REASONS = [
  "Customer requested cancellation",
  "Product returned / damaged",
  "Duplicate transaction / billing error",
  "Out of stock / unfulfilled order",
  "Fraudulent transaction / chargeback prevention",
];
