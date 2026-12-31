import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import SearchableDatabaseSelect from "../Universal/SearchableDatabaseSelect";
import { RETURN_CATEGORIES, RETURN_REASONS } from "./ReturnsShared";

export default function ReturnCreateModal({ onClose, onCreate, orders = [], isPage = false }) {
  const [f, setF] = useState({
    order: "",
    customer: "",
    email: "",
    product: "",
    variant: "",
    category: "Men > Shirts",
    reason: "Size too small",
    refund: "",
  });
  const [selectedOrder, setSelectedOrder] = useState(null);

  const change = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    setF((prev) => ({
      ...prev,
      order: order.id,
      customer: order.customer || prev.customer,
      email: order.email || prev.email,
      product: order.product || prev.product,
      variant: order.variant || prev.variant,
      category: order.category || prev.category,
      refund:
        order.amount ||
        (Number(String(order.total || "").replace(/\D/g, "")) || prev.refund),
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!f.customer || !f.product || !f.refund) return;
    onCreate({
      orderId: selectedOrder?.id || selectedOrder?.orderId || f.order,
      order: f.order,
      customer: f.customer.trim(),
      email: f.email.trim(),
      product: f.product.trim(),
      variant: f.variant || "Standard",
      category: f.category,
      reason: f.reason,
      refund: Number(f.refund),
      refundAmount: Number(f.refund),
      status: "Requested",
      refundStatus: "-",
    });
  };

  const categoryOptions = RETURN_CATEGORIES.slice(1);
  const reasonOptions = RETURN_REASONS.slice(1);

  const formContent = (
    <>
      <div className="flex justify-between items-center border-b border-[#ededf8] pb-3">
          <h2 className="m-0 text-[20px] font-extrabold text-[#191b23] max-[650px]:text-[18px]">Create Return</h2>
          <button type="button" className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3.5 max-[650px]:grid-cols-1 max-[650px]:gap-2.5">
          {/* Order Search & Fetch Field */}
          <div className="grid gap-1.5" style={{ gridColumn: "1 / -1" }}>
            <div className="flex justify-between items-start mb-[5px] w-full gap-[6px] flex-wrap max-[650px]:flex-col max-[650px]:items-start max-[650px]:gap-1">
              <label className="text-xs font-extrabold text-[#191b23] leading-[1.4] max-[650px]:text-[11.5px] max-[650px]:w-full max-[650px]:break-words">
                Order ID <span className="font-semibold text-[#0056c3] text-[11.5px]">(Fetch from Orders Database)</span>
              </label>
              {selectedOrder && (
                <span className="text-[11px] font-bold text-[#138a42] bg-[#def6e5] py-[2px] px-2 rounded-full whitespace-nowrap shrink-0 max-[650px]:text-[10.5px] max-[650px]:whitespace-normal max-[650px]:break-words">
                  ✓ Auto-fetched from {selectedOrder.id}
                </span>
              )}
            </div>
            <SearchableDatabaseSelect
              type="order"
              items={orders}
              value={f.order}
              placeholder="Search by Order ID / customer name"
              onSelect={handleSelectOrder}
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Order ID</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="order"
              value={f.order}
              onChange={change}
              placeholder="e.g. #ORD1001"
              required
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Customer Name</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="customer"
              value={f.customer}
              onChange={change}
              placeholder="Customer Name"
              required
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Email</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              type="email"
              name="email"
              value={f.email}
              onChange={change}
              placeholder="customer@example.com"
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Product</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="product"
              value={f.product}
              onChange={change}
              placeholder="Product Name"
              required
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Variant</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              name="variant"
              value={f.variant}
              onChange={change}
              placeholder="e.g. M / White"
            />
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Category</label>
            <div className="[&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[39px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-[13px] [&_.master-dropdown-trigger]:font-medium [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[9999]">
              <MasterDropdown
                options={categoryOptions}
                value={f.category}
                onChange={(val) => setF((prev) => ({ ...prev, category: val }))}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Reason</label>
            <div className="[&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[39px] [&_.master-dropdown-trigger]:px-3 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-lg [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-[13px] [&_.master-dropdown-trigger]:font-medium [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[9999]">
              <MasterDropdown
                options={reasonOptions}
                value={f.reason}
                onChange={(val) => setF((prev) => ({ ...prev, reason: val }))}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-extrabold text-[#191b23]">Refund Amount (₹)</label>
            <input
              className="w-full border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[13px] font-semibold outline-none focus:border-[#0056c3]"
              type="number"
              name="refund"
              value={f.refund}
              onChange={change}
              placeholder="e.g. 2549"
              required
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4 max-[650px]:flex-col-reverse max-[650px]:gap-2">
          <button type="button" className="h-10 rounded-[9px] px-3.5 inline-flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] max-[650px]:w-full max-[650px]:h-[38px] max-[650px]:text-[12.5px]" onClick={onClose}>
            Cancel
          </button>
          <button className="h-10 rounded-[9px] px-3.5 inline-flex items-center justify-center gap-2 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white max-[650px]:w-full max-[650px]:h-[38px] max-[650px]:text-[12.5px]">
            <FiPlus /> Create Return
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-2xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-[650px]:p-4"
            onSubmit={submit}
          >
            {formContent}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(620px,100%)] max-h-[90vh] overflow-visible bg-white rounded-xl shadow-[0_18px_50px_rgba(25,27,35,0.12)] p-[18px] border border-[#c2c6d5] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full max-[650px]:p-[14px_12px] max-[650px]:max-h-[88vh] max-[650px]:overflow-y-auto"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}
