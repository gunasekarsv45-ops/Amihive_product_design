import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { FiRefreshCw, FiArrowLeft } from "react-icons/fi";
import BannerModal from "../../../components/Admin/Banners/BannerModal";
import BannersAdminSkeleton from "../../../components/Admin/skeletons/BannersAdminSkeleton";
import { AdminBannersProvider, useAdminBanners } from "../../../context/AdminBannersContext";

function BannerFormPageInner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { banners, createBanner, updateBanner, loading } = useAdminBanners();

  const existingBanner = useMemo(() => {
    if (location.state?.banner) return location.state.banner;
    if (location.state?.presetPlacement) return { placement: location.state.presetPlacement };
    if (!id) return null;
    return banners.find((b) => String(b.id) === String(id) || String(b.rawId) === String(id)) || null;
  }, [location.state, id, banners]);

  const handleSave = async (payload) => {
    if (existingBanner?.id || id) {
      await updateBanner(existingBanner?.id || id, payload);
    } else {
      await createBanner(payload);
    }
  };

  if (id && loading && !existingBanner) {
    return <BannersAdminSkeleton />;
  }

  if (id && !loading && !existingBanner) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-xl mx-auto bg-white rounded-xl border border-[#c2c6d5]/70 p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-[#191b23] mb-2">Banner Not Found</h2>
          <p className="text-xs text-[#5a6272] mb-4">The banner you are trying to edit could not be found or has been removed.</p>
          <button
            type="button"
            onClick={() => navigate("/banners")}
            className="inline-flex items-center gap-2 text-xs font-bold text-white bg-[#0056c3] px-4 py-2 rounded-lg hover:bg-[#004094] transition-colors"
          >
            <FiArrowLeft size={15} /> Back to Banners
          </button>
        </div>
      </div>
    );
  }

  return (
    <BannerModal
      key={existingBanner?.id || id || "new-banner"}
      isPage
      initial={existingBanner}
      existingBanners={banners}
      onClose={() => navigate("/banners")}
      onSave={handleSave}
    />
  );
}

export default function BannerFormPage() {
  return (
    <AdminBannersProvider>
      <BannerFormPageInner />
    </AdminBannersProvider>
  );
}
