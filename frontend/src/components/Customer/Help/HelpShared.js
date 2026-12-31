import {
  FiPackage,
  FiRotateCcw,
  FiShield,
  FiCreditCard,
  FiTruck,
  FiCompass,
  FiTool,
} from "react-icons/fi";
import { DEFAULT_FAQS } from "../../../context/HelpContext";

export const TOPIC_OPTIONS = [
  { value: "order", label: "Order Tracking & Delivery" },
  { value: "return", label: "7-Day Vault Return Request" },
  { value: "warranty", label: "Movement Warranty & Service" },
  { value: "authenticity", label: "Certificate & Provenance" },
  { value: "bespoke", label: "Bespoke Horology Commission" },
];

export const FAQ_CATEGORIES = [
  { id: "all", label: "All Questions", icon: FiCompass },
  { id: "orders", label: "Orders & Tracking", icon: FiPackage },
  { id: "shipping", label: "Shipping & Delivery", icon: FiTruck },
  { id: "returns", label: "Returns & Vault Warranty", icon: FiRotateCcw },
  { id: "authenticity", label: "Authenticity & Calibre", icon: FiShield },
  { id: "payments", label: "Payments & Invoicing", icon: FiCreditCard },
  { id: "service", label: "Service & Maintenance", icon: FiTool },
];

export const FAQS_DATA = DEFAULT_FAQS;
