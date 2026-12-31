import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CustomerHeader, MasterFooter } from "../../../components/Customer/Universal";
import {
  ProductOverviewBreadcrumb,
  ProductOverviewGallery,
  ProductOverviewBuyPanel,
  ProductOverviewTechSpecs,
  ProductOverviewCraftStory,
  ProductOverviewCollectionCarousel,
  ProductOverviewReviews,
  ProductOverviewFaqs,
  ProductOverviewRecentlyViewed,
  ProductFrequentlyBoughtTogether,
} from "../../../components/Customer/ProductOverview";
import ProductDetailsSkeleton from "../../../components/Customer/skeletons/ProductDetailsSkeleton.jsx";
import NotFound404 from "../errorpages/404.jsx";
import { useProductOverview } from "../../../hooks/useProductOverview";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import { ProductQuestionsProvider } from "../../../context/ProductQuestionsContext";
import { BundleProvider } from "../../../context/BundleContext";

export default function ProductOverview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedColor, setSelectedColor] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedColor("");
  }, [id]);

  const {
    product,
    isLoading,
    isNotFound,
    relatedProducts,
    isRelatedLoading,
    hasMoreRelated,
    isLoadingMoreRelated,
    handleLoadMoreRelated,
    reviews,
    recentProducts,
    isRecentLoading,
    hasMoreRecent,
    isLoadingMoreRecent,
    handleLoadMoreRecent,
    storeInfo: hookStoreInfo,
    cartCount: hookCartCount,
    wishlistCount: hookWishlistCount,
    isWishlisted,
    isNotifySubscribed,
    isNotifyLoading,
    toastMessage,
    showToast,
    handleAddToCart: originalAddToCart,
    handleBuyNow,
    handleToggleWishlist: originalToggleWishlist,
    handleToggleNotifyMe,
    refreshBadges,
  } = useProductOverview();

  const {
    cartCount: ctxCartCount,
    wishlistCount: ctxWishlistCount,
    storeInfo: ctxStoreInfo,
    refreshCounts,
  } = useHeaderFooter();

  const cartCount = hookCartCount ?? ctxCartCount;
  const wishlistCount = hookWishlistCount ?? ctxWishlistCount;
  const storeInfo = hookStoreInfo || ctxStoreInfo;

  // Image of the selected colour variant (falls back to the first colour)
  const activeImageUrl = useMemo(() => {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    const colors = Array.isArray(product?.colors) ? product.colors : [];
    const color = String(selectedColor || colors[0] || "").trim().toLowerCase();
    if (!color) return "";
    const match = variants.find(
      (v) => String(v.color || "").trim().toLowerCase() === color && v.imageUrl
    );
    return match?.imageUrl || "";
  }, [product, selectedColor]);

  const handleAddToCart = (...args) => {
    const res = originalAddToCart(...args);
    refreshCounts();
    return res;
  };

  const handleToggleWishlist = (...args) => {
    const res = originalToggleWishlist(...args);
    refreshCounts();
    return res;
  };

  const handleHome = () => navigate("/");
  const handleCatalogue = () => navigate("/products");
  const handleCart = () => navigate("/cart");

  const handleExploreWatch = (watch) => {
    if (watch?.id) {
      navigate(`/product/${watch.id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRecentClick = (item) => {
    if (item?.id) {
      navigate(`/product/${item.id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (isNotFound) {
    return <NotFound404 />;
  }

  if (isLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product) {
    return <NotFound404 />;
  }

  return (
    <div className="horology-atelier-root min-h-screen bg-surface antialiased flex flex-col justify-between pb-0 overflow-x-clip">
      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
        onNavigateToCatalogue={handleCatalogue}
        onNavigateToCart={handleCart}
        onNavigateHome={handleHome}
        cartCount={cartCount ?? undefined}
        wishlistCount={wishlistCount ?? undefined}
      />

      <main id="main-content" className="w-full pt-20 sm:pt-24 bg-surface min-h-screen flex-1">
        <div className="flex flex-col w-full">
          <ProductOverviewBreadcrumb
            category={product?.category || "Watches"}
            model={product?.name || ""}
            reference={product?.sku ? `Ref. ${product.sku}` : ""}
          />

          <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pb-space-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
              <ProductOverviewGallery
                images={product?.images}
                activeImageUrl={activeImageUrl}
                inStock={product?.inStock}
                lowStock={product?.lowStock}
                availableStock={product?.availableStock}
              />

              <ProductOverviewBuyPanel
                product={product}
                storeInfo={storeInfo}
                selectedColor={selectedColor}
                onColorChange={setSelectedColor}
                onBuyNow={handleBuyNow}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                isWishlisted={isWishlisted}
                isNotifySubscribed={isNotifySubscribed}
                isNotifyLoading={isNotifyLoading}
                onToggleNotifyMe={handleToggleNotifyMe}
              />
            </div>
          </section>

          <BundleProvider
            productId={product?.id}
            onToast={showToast}
            onCartUpdated={(cart) => {
              refreshBadges(cart?.itemCount ?? null);
              refreshCounts();
            }}
          >
            <ProductFrequentlyBoughtTogether />
          </BundleProvider>

          <ProductOverviewTechSpecs product={product} />

          <ProductOverviewCraftStory
            product={product}
            onReadEssay={() =>
              showToast(`Opening '${product?.name || "Atelier"}' Horological Essay...`)
            }
          />

          <ProductOverviewCollectionCarousel
            product={product}
            items={relatedProducts}
            onExplore={handleExploreWatch}
            onAddToCart={handleAddToCart}
            isLoading={isRelatedLoading}
            isLoadingMore={isLoadingMoreRelated}
            hasMore={hasMoreRelated}
            onLoadMore={handleLoadMoreRelated}
          />

          <ProductOverviewReviews
            reviews={reviews}
            averageRating={product?.formattedRating}
            reviewCount={product?.reviewCount}
          />

          <ProductQuestionsProvider productId={product?.id}>
            <ProductOverviewFaqs product={product} storeInfo={storeInfo} />
          </ProductQuestionsProvider>

          <ProductOverviewRecentlyViewed
            items={recentProducts}
            onItemClick={handleRecentClick}
            onAddToCart={handleAddToCart}
            hasMore={hasMoreRecent}
            isLoading={isRecentLoading}
            isLoadingMore={isLoadingMoreRecent}
            onLoadMore={handleLoadMoreRecent}
          />
        </div>
      </main>

      <MasterFooter />
    </div>
  );
}