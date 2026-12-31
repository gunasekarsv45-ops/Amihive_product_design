package ecommerce_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public final class HomeDtos {

    private HomeDtos() {
    }

    public record ProductCard(
            Long id,
            String name,
            String brand,
            String category,
            String imageUrl,
            List<String> images,
            Double price,
            Double mrp,
            Integer discountPercent,
            Double rating,
            Long reviewCount,
            Boolean inStock,
            LocalDateTime dealEndsAt) {
    }

    public record CategoryCard(
            Long id,
            String name,
            String description,
            String imageUrl,
            Long productCount) {
    }

    public record SubcategoryCard(
            Long id,
            String name,
            String description,
            Long categoryId,
            String categoryName,
            Long productCount) {
    }

    public record ReviewCard(
            Long id,
            String userName,
            String userInitials,
            Integer rating,
            Long productId,
            String productName,
            String text,
            LocalDateTime createdAt) {
    }

    public record BudgetTier(
            int id,
            String label,
            Double minPrice,
            Double maxPrice,
            Long productCount,
            String imageUrl) {
    }

    public record BrandCard(
            String name,
            Long productCount,
            String logoUrl) {
    }

    public record StoreInfo(
            String storeName,
            String storeDescription,
            String supportEmail,
            String phoneNumber,
            String storeLogoUrl,
            String currency,
            String country,
            Double shippingRate,
            Double freeShippingThreshold,
            Boolean codEnabled,
            Boolean enableWishlist,
            Boolean enableProductReviews,
            Boolean enableGuestCheckout,
            Boolean maintenanceMode) {
    }

    public record ProductIdsRequest(List<Long> ids) {
    }

    /*
     * Home banner. countdownEndsAt is only filled while the countdown is
     * still running. serverTime lets the browser correct its own clock.
     */
    public record HomeBanner(
            Long id,
            String title,
            String subtitle,
            String campaign,
            String imageUrl,
            String linkUrl,
            String ctaText,
            String placement,
            Integer sortOrder,
            Boolean showCountdown,
            LocalDateTime countdownEndsAt,
            LocalDateTime serverTime) {
    }

    public record ValueDeal(
            Long id,
            String title,
            String description,
            String couponCode,
            String discountType,
            Double discountValue,
            Double minOrderValue,
            LocalDateTime endsAt,
            LocalDateTime serverTime) {
    }

    public record ContentItem(
            Long id,
            String section,
            Integer sortOrder,
            String icon,
            String title,
            String description,
            String imageUrl,
            String tag,
            String statOneLabel,
            String statOneValue,
            String statTwoLabel,
            String statTwoValue) {
    }

    public record ReviewSummary(
            Double averageRating,
            Long totalReviews) {
    }
}