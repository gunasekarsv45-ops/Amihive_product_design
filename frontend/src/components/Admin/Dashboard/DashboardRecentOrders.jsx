import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronRight, FiCheck } from "react-icons/fi";
import OrdersTable from "../Orders/OrdersTable";
import DashboardUpdateStatusModal from "./DashboardUpdateStatusModal";

export default function DashboardRecentOrders({
  initialOrders = [],
  totalCount = 0,
  onStatusUpdateConfirm,
}) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(initialOrders);
  const [selected, setSelected] = useState([]);
  const [statusConfig, setStatusConfig] = useState(null);
  const [localToast, setLocalToast] = useState(null);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const toggle = (id) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    );

  const openStatusModal = (target) => {
    const ids = Array.isArray(target) ? target : [target.id];
    const currentStatus =
      ids.length === 1
        ? orders.find((o) => o.id === ids[0])?.status || ""
        : "";
    setStatusConfig({ ids, currentStatus });
  };

  const confirmStatusUpdate = ({ status, note, tracking, notify }) => {
    const ids = statusConfig.ids;

    if (onStatusUpdateConfirm) {
      onStatusUpdateConfirm({ ids, status, note, tracking, notify });
    } else {
      setOrders((current) =>
        current.map((order) =>
          ids.includes(order.id)
            ? {
                ...order,
                status,
                tracking: tracking || order.tracking || "",
                lastStatusNote: note,
                customerNotified: notify,
              }
            : order
        )
      );
      setLocalToast({
        title:
          ids.length === 1
            ? `${ids[0]} updated to ${status}`
            : `${ids.length} orders updated`,
        message: notify
          ? "Customer notification is enabled for this update."
          : "Status saved without customer notification.",
      });
      window.setTimeout(() => setLocalToast(null), 3200);
    }

    setSelected([]);
    setStatusConfig(null);
  };

  return (
    <section className="min-w-0 bg-white border border-[#c2c6d5]/60 rounded-[10px] min-[651px]:rounded-[12px] p-3 min-[651px]:p-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden">
      <div className="flex justify-between items-center gap-3">
        <h3 className="m-0 text-[15px] min-[651px]:text-[17.5px] font-extrabold tracking-[-0.02em] text-[#191b23]">Recent Orders</h3>
        <button className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-opacity duration-180 hover:opacity-80" onClick={() => navigate("/orders")}>
          View all orders <FiChevronRight />
        </button>
      </div>
      <div className="mt-3.5">
        <OrdersTable
          orders={orders}
          selected={selected}
          onToggle={toggle}
          onViewDetails={() => navigate("/orders")}
          onUpdateStatus={openStatusModal}
          totalCount={totalCount}
        />
      </div>

      <AnimatePresence>
        {statusConfig && (
          <DashboardUpdateStatusModal
            key={`${statusConfig.ids.join("-")}-${statusConfig.currentStatus}`}
            config={statusConfig}
            onClose={() => setStatusConfig(null)}
            onConfirm={confirmStatusUpdate}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {localToast && (
          <motion.div
            className="fixed right-[18px] top-[80px] z-[140] min-w-[280px] max-w-[380px] flex items-start gap-2.5 p-[12px_14px] rounded-[10px] bg-white border border-[#ccebd7] shadow-[0_14px_36px_rgba(25,27,35,0.14)]"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
          >
            <span className="w-7 h-7 rounded-full bg-[#def6e5] text-[#138a42] grid place-items-center shrink-0 font-extrabold text-sm">
              <FiCheck />
            </span>
            <div>
              <strong className="block text-[12.5px] font-extrabold text-[#191b23]">{localToast.title}</strong>
              <small className="block mt-0.5 text-[#424753] text-[11px] leading-[1.4] font-medium">{localToast.message}</small>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
