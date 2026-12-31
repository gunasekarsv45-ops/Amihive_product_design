package ecommerce_backend.dto;

public record WishlistItemResponse(
        Long wishlistId,
        Long productId,
        String name,
        String brand,
        String category,
        String variant,
        String sku,
        String imageUrl,
        double price,
        Double mrp,
        Integer discountPercent,
        int availableStock,
        boolean inStock,
        boolean lowStock,
        boolean purchasable,
        double rating,
        long reviewCount) {
}