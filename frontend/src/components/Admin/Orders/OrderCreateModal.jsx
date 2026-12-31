import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus, FiMinus, FiTrash2, FiShoppingBag, FiAlertCircle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import SearchableDatabaseSelect from "../Universal/SearchableDatabaseSelect";
import {
  SHIPPING_METHODS,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "./OrdersShared";

// MasterDropdown renders its trigger as the FIRST child div of the root wrapper.
// These classes size that trigger like the other 42px inputs and let long labels wrap.
const dropdownTriggerClass =
  "w-full relative [&>div:first-child]:!h-[42px] [&>div:first-child]:!rounded-[9px] [&>div:first-child]:!border-[#c2c6d5] [&>div:first-child]:!px-[11px] [&>div:first-child]:!text-[13px] [&>div:first-child>span]:!text-[13px] [&>div:first-child>span]:!font-semibold";

const dropdownMenuClass = "[&>div]:!whitespace-normal [&>div]:!break-words";

let lineKeySeed = 0;
const newLine = () => ({ key: `line-${++lineKeySeed}`, productId: "", qty: 1 });

export default function OrderCreateModal({
  productCatalog = [],
  customers = [],
  onClose,
  onCreate,
  isPage = false,
}) {
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const handleSelectCustomer = (c) => {
    setSelectedCustomer(c);
    setCustomer({
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || c.mobile || "",
      address: typeof c.address === "string" ? c.address : "",
    });
  };

  // Normalised, non-archived product list (works with raw /admin/products rows)
  const catalog = useMemo(
    () =>
      (Array.isArray(productCatalog) ? productCatalog : [])
        .filter((p) => p && p.id != null && !p.archived)
        .map((p) => ({
          ...p,
          id: p.id,
          name: p.name || p.product || p.title || `Product #${p.id}`,
          price: Number(p.price ?? p.sellingPrice ?? 0) || 0,
        })),
    [productCatalog]
  );

  // Starts with ONE empty row. Nothing is auto-picked, so the admin chooses explicitly.
  const [lineItems, setLineItems] = useState(() => [newLine()]);
  const [shipping, setShipping] = useState("Standard");
  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [orderStatus, setOrderStatus] = useState("Processing");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const updateCustomer = (key, value) =>
    setCustomer((c) => ({ ...c, [key]: value }));

  const updateLine = (index, patch) => {
    setLineItems((items) =>
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const addLine = () => setLineItems((items) => [...items, newLine()]);

  const removeLine = (index) =>
    setLineItems((items) =>
      items.length === 1 ? [newLine()] : items.filter((_, i) => i !== index)
    );

  const findProduct = (productId) =>
    productId === "" || productId == null
      ? null
      : catalog.find((p) => String(p.id) === String(productId)) || null;

  // Options for one row: every product except those already chosen in OTHER rows
  const optionsForLine = (index) => {
    const chosenElsewhere = new Set(
      lineItems
        .filter((_, i) => i !== index)
        .map((l) => String(l.productId))
        .filter((v) => v !== "")
    );
    return catalog
      .filter((p) => !chosenElsewhere.has(String(p.id)))
      .map((p) => ({
        value: p.id,
        label: `${p.name} — ₹${p.price.toLocaleString("en-IN")}`,
      }));
  };

  // Only rows with a real product are sent (blank rows are ignored)
  const resolvedItems = lineItems
    .map((item) => {
      const product = findProduct(item.productId);
      if (!product) return null;
      return { ...product, productId: product.id, qty: item.qty };
    })
    .filter(Boolean);

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.qty,
    0
  );
  const shippingFee =
    shipping === "Express" ? 199 : shipping === "Same Day" ? 349 : 0;
  const grandTotal = subtotal + shippingFee;
  const totalQty = resolvedItems.reduce((sum, item) => sum + item.qty, 0);

  const valid =
    customer.name.trim() &&
    customer.email.trim() &&
    customer.phone.trim() &&
    customer.address.trim() &&
    resolvedItems.length > 0;

  const handleSubmit = () => {
    if (!valid || submitting) return;
    setSubmitError("");
    setSubmitting(true);

    Promise.resolve()
      .then(() =>
        onCreate({
          customer,
          lineItems: resolvedItems,
          shipping,
          paymentMethod,
          paymentStatus,
          orderStatus,
          note,
          grandTotal,
          totalQty,
        })
      )
      .catch((err) => {
        // Stay on the page and show what went wrong instead of leaving
        setSubmitError(err?.message || "Could not create the order. Please try again.");
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const modalContent = (
    <>
      <div className="sticky top-0 z-[3] bg-white flex items-start justify-between gap-4 p-4.5 px-5 pb-3.5 border-b border-[#ededf8] max-sm:p-3">
        <div>
          <h2 className="m-0 text-[21px] font-extrabold tracking-[-0.02em] text-[#191b23] max-sm:text-lg">
            Create Order
          </h2>
        </div>
        <button
          type="button"
          className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#191b23] hover:bg-[#f3f3fe] cursor-pointer transition-colors shrink-0"
          onClick={onClose}
        >
          <FiX />
        </button>
      </div>

      <div className="p-4.5 px-5 pb-5 max-sm:p-2.5">
        <section className="border border-[#ededf8] rounded-[10px] bg-white p-[15px] mb-3 max-sm:p-2.5 max-sm:mb-2.5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
              Customer Details
            </h3>
            <span className="text-[11px] text-[#424753] font-semibold">
              Required information
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 max-sm:grid-cols-1 max-sm:gap-2">
            <div className="col-span-full mb-1.5 grid gap-1.5">
              <div className="flex justify-between items-start mb-1.25 w-full gap-1.5 flex-wrap max-sm:flex-col max-sm:gap-1">
                <label className="text-xs font-extrabold text-[#191b23] leading-[1.4] m-0 max-w-full break-words max-sm:text-[11.5px]">
                  Customer{" "}
                  <span className="font-semibold text-[#0056c3] text-[11.5px]">
                    (Fetch from Customers Database)
                  </span>
                </label>
                {selectedCustomer && (
                  <span className="text-[11px] font-bold text-[#138a42] bg-[#def6e5] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 max-sm:text-[10.5px] max-sm:whitespace-normal">
                    ✓ Fetched: {selectedCustomer.name}
                  </span>
                )}
              </div>
              <SearchableDatabaseSelect
                type="customer"
                items={customers}
                value={customer.name}
                placeholder="Search the customer's"
                onSelect={handleSelectCustomer}
              />
            </div>

            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Customer name
              </label>
              <input
                value={customer.name}
                onChange={(e) => updateCustomer("name", e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full h-[42px] px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">Email</label>
              <input
                type="email"
                value={customer.email}
                onChange={(e) => updateCustomer("email", e.target.value)}
                placeholder="customer@example.com"
                className="w-full h-[42px] px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">Phone</label>
              <input
                value={customer.phone}
                onChange={(e) => updateCustomer("phone", e.target.value)}
                placeholder="e.g. +91 9876543210"
                className="w-full h-[42px] px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Shipping method
              </label>
              <MasterDropdown
                options={SHIPPING_METHODS}
                value={shipping}
                onChange={setShipping}
                className={dropdownTriggerClass}
              />
            </div>
            <div className="col-span-full grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Shipping address
              </label>
              <textarea
                value={customer.address}
                onChange={(e) => updateCustomer("address", e.target.value)}
                placeholder="Full delivery address"
                className="w-full min-h-[76px] p-2.5 px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold resize-y focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
          </div>
        </section>

        <section className="border border-[#ededf8] rounded-[10px] bg-white p-[15px] mb-3 max-sm:p-2.5 max-sm:mb-2.5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="m-0 text-sm font-extrabold text-[#191b23]">Products</h3>
            <span className="text-[11px] text-[#424753] font-semibold">
              {totalQty} item{totalQty === 1 ? "" : "s"}
            </span>
          </div>

          {catalog.length === 0 && (
            <div className="mb-2.5 p-2.5 rounded-[9px] bg-[#fff7e6] border border-[#ffd591] text-[12px] font-semibold text-[#8a5a00]">
              No products are available yet. They may still be loading — if this stays, add a product first.
            </div>
          )}

          <div className="grid gap-2">
            {lineItems.map((item, index) => {
              const product = findProduct(item.productId);
              const lineTotal = product ? product.price * item.qty : 0;
              return (
                <div
                  className="grid grid-cols-[minmax(0,1.6fr)_120px_120px_38px] gap-2 items-end p-2.5 border border-[#ededf8] rounded-[9px] bg-[#f3f3fe] max-sm:grid-cols-[1fr_1fr_auto] max-sm:gap-2"
                  key={item.key}
                >
                  <div className="grid gap-1.5 min-w-0 max-sm:col-span-full">
                    <label className="text-xs font-extrabold text-[#191b23]">
                      Product
                    </label>
                    <MasterDropdown
                      options={optionsForLine(index)}
                      value={item.productId}
                      placeholder="Select product"
                      onChange={(val) => updateLine(index, { productId: val })}
                      className={dropdownTriggerClass}
                      menuClassName={dropdownMenuClass}
                      maxHeight="260px"
                    />
                  </div>

                  <div className="grid gap-1.5 min-w-0">
                    <label className="text-xs font-extrabold text-[#191b23]">
                      Quantity
                    </label>
                    <div className="h-[42px] border border-[#c2c6d5] rounded-[9px] bg-white grid grid-cols-[34px_1fr_34px] items-center">
                      <button
                        type="button"
                        className="h-full border-0 bg-transparent grid place-items-center text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] rounded-lg transition-colors"
                        onClick={() =>
                          updateLine(index, { qty: Math.max(1, item.qty - 1) })
                        }
                      >
                        <FiMinus />
                      </button>
                      <strong className="text-center text-[13px] font-extrabold text-[#191b23]">
                        {item.qty}
                      </strong>
                      <button
                        type="button"
                        className="h-full border-0 bg-transparent grid place-items-center text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] rounded-lg transition-colors"
                        onClick={() => updateLine(index, { qty: item.qty + 1 })}
                      >
                        <FiPlus />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-1.5 min-w-0">
                    <label className="text-xs font-extrabold text-[#191b23]">
                      Line total
                    </label>
                    <div className="h-[42px] border border-[#ededf8] rounded-[9px] bg-white flex items-center justify-end px-2.5 text-[13px] font-extrabold text-[#191b23]">
                      ₹{lineTotal.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-[38px] h-[42px] border border-[#c2c6d5] rounded-[9px] bg-white text-[#d32f2f] grid place-items-center text-base cursor-pointer transition-colors duration-180 hover:bg-[#ffe2df]"
                    title="Remove product"
                    onClick={() => removeLine(index)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="h-[38px] border border-dashed border-[#0056c3] rounded-[9px] bg-[#f7faff] text-[#004094] px-3.5 flex items-center gap-1.75 text-xs font-extrabold cursor-pointer transition-colors duration-180 hover:bg-[#ebf3ff] mt-2.5"
            onClick={addLine}
          >
            <FiPlus /> Add another product
          </button>
        </section>

        <section className="border border-[#ededf8] rounded-[10px] bg-white p-[15px] mb-3 max-sm:p-2.5 max-sm:mb-2.5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="m-0 text-sm font-extrabold text-[#191b23]">
              Payment & Fulfillment
            </h3>
            <span className="text-[11px] text-[#424753] font-semibold">
              Initial order state
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 max-sm:grid-cols-1 max-sm:gap-2">
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Payment method
              </label>
              <MasterDropdown
                options={PAYMENT_METHODS}
                value={paymentMethod}
                onChange={setPaymentMethod}
                className={dropdownTriggerClass}
              />
            </div>
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Payment status
              </label>
              <MasterDropdown
                options={PAYMENT_STATUSES}
                value={paymentStatus}
                onChange={setPaymentStatus}
                className={dropdownTriggerClass}
              />
            </div>
            <div className="grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Order status
              </label>
              <MasterDropdown
                options={["Pending", "Processing", "Packed", "Shipped"]}
                value={orderStatus}
                onChange={setOrderStatus}
                className={dropdownTriggerClass}
              />
            </div>
            <div className="col-span-full grid gap-1.5 min-w-0">
              <label className="text-xs font-extrabold text-[#191b23]">
                Internal note{" "}
                <span className="font-medium text-[#737785]">
                  (optional)
                </span>
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add any instruction or note for the order team..."
                className="w-full min-h-[76px] p-2.5 px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold resize-y focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-[1fr_320px] gap-3.5 items-start max-md:flex max-md:flex-col max-md:gap-3">
          <div className="p-3.5 border border-[#ededf8] rounded-[9px] bg-[#f3f3fe] text-xs text-[#424753] leading-[1.6] font-medium max-md:order-1 max-md:w-full">
            The new order will be added to the top of the Orders table
            immediately. You can open it, update its fulfillment status, print
            the invoice, or select it for bulk actions.
          </div>

          <div className="border border-[#ededf8] rounded-[10px] bg-white p-3.5 max-md:order-2 max-md:w-full">
            <div className="flex justify-between gap-3 py-1.75 text-[12.5px] text-[#424753] font-medium">
              <span>Subtotal</span>
              <strong className="text-[#191b23] font-extrabold">
                ₹{subtotal.toLocaleString("en-IN")}
              </strong>
            </div>
            <div className="flex justify-between gap-3 py-1.75 text-[12.5px] text-[#424753] font-medium">
              <span>Shipping</span>
              <strong className="text-[#191b23] font-extrabold">
                {shippingFee
                  ? `₹${shippingFee.toLocaleString("en-IN")}`
                  : "Free"}
              </strong>
            </div>
            <div className="flex justify-between gap-3 py-1.75 mt-1.25 pt-2.75 border-t border-[#ededf8] text-[14.5px] font-extrabold text-[#191b23]">
              <span>Order Total</span>
              <strong>₹{grandTotal.toLocaleString("en-IN")}</strong>
            </div>
          </div>
        </div>

        {submitError && (
          <div className="mt-3 p-3 rounded-[9px] bg-[#fee2e2] border border-[#fca5a5] flex items-start gap-2 text-xs font-semibold text-[#991b1b]">
            <FiAlertCircle className="shrink-0 mt-0.5 text-sm" />
            <span>{submitError}</span>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-[3] bg-white border-t border-[#ededf8] p-3.5 px-5 pb-4.5 flex justify-end gap-2 max-sm:p-3 max-sm:flex-row max-sm:items-center">
        <button
          type="button"
          className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-sm:flex-1 max-sm:h-[38px] max-sm:text-[12.5px]"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="button"
          className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] disabled:opacity-45 disabled:cursor-not-allowed max-sm:flex-1 max-sm:h-[38px] max-sm:text-[12.5px]"
          disabled={!valid || submitting}
          onClick={handleSubmit}
        >
          <FiShoppingBag /> {submitting ? "Creating..." : "Create Order"}
        </button>
      </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-4xl mx-auto">
          <section className="bg-white border border-[#c2c6d5]/80 rounded-[16px] shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-sm:p-4">
            {modalContent}
          </section>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 z-[125] bg-[#191b23]/55 backdrop-blur-[4px] grid place-items-center p-5 max-sm:p-2 overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="w-[min(880px,100%)] max-h-[92vh] overflow-y-auto bg-white border border-[#c2c6d5] rounded-[14px] shadow-[0_24px_70px_rgba(25,27,35,0.2)] max-sm:w-[calc(100vw-16px)] max-sm:max-w-[calc(100vw-16px)] max-sm:max-h-[88vh] max-sm:rounded-xl"
        initial={{ opacity: 0, y: 22, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 22, scale: 0.985 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
      >
        {modalContent}
      </motion.section>
    </motion.div>
  );
}