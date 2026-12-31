package ecommerce_backend.dto;

/*
 * One card in the storefront "Shop by Category" section.
 * Returned by GET /api/home/shop-by-category (public, active categories only).
 */
public record ShopByCategoryCard(
        Long id,
        String name,
        String description,
        String imageUrl,
        String linkUrl,
        Long productCount,
        String countBadge,
        Integer sortOrder) {
}