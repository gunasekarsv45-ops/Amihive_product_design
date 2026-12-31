package ecommerce_backend.dto;

/*
 * Admin Categories page response.
 * linkUrl   = the link the storefront card will use (auto-built when not set).
 * status    = ACTIVE or INACTIVE (same value as "active").
 * productCount / countBadge = live number of published products in this
 *             category (countBadge example: "5 Pieces"). Not editable.
 */
public record CategoryResponse(
        Long id,
        String name,
        String description,
        String imageUrl,
        String linkUrl,
        Boolean active,
        String status,
        Integer sortOrder,
        Long productCount,
        String countBadge) {
}