import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import CouponModalForm from "../../../components/Admin/Coupons/CouponModalForm";
import { AdminCouponsProvider, useAdminCoupons } from "../../../context/AdminCouponsContext";

function CouponFormPageInner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { coupons, createCoupon, updateCoupon, updating } = useAdminCoupons();

  const existingCoupon = useMemo(() => {
    if (location.state?.coupon) return location.state.coupon;
    if (!id) return null;
    return coupons.find((c) => String(c.id) === String(id)) || null;
  }, [location.state, id, coupons]);

  const modal = useMemo(
    () => ({
      mode: existingCoupon ? "edit" : "new",
      coupon: existingCoupon,
    }),
    [existingCoupon]
  );

  const handleSave = async (payload, onError) => {
    try {
      if (existingCoupon?.id || id) {
        await updateCoupon(existingCoupon?.id || id, payload);
      } else {
        await createCoupon(payload);
      }
      navigate("/coupons");
    } catch (err) {
      if (onError) onError(err);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-md:p-4">
          <div className="pb-3 border-b border-[#ededf8] mb-5">
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              {existingCoupon ? "Edit Coupon" : "Create Coupon"}
            </h2>
            <p className="text-xs text-[#5a6272] mt-1 m-0">
              Configure promotional codes, percentage or fixed discount, usage limits and schedule.
            </p>
          </div>
          <CouponModalForm
            key={existingCoupon?.id || id || "new-coupon"}
            modal={modal}
            onSave={handleSave}
            onClose={() => navigate("/coupons")}
            updating={updating}
          />
        </div>
      </div>
    </div>
  );
}

export default function CouponFormPage() {
  return (
    <AdminCouponsProvider>
      <CouponFormPageInner />
    </AdminCouponsProvider>
  );
}
