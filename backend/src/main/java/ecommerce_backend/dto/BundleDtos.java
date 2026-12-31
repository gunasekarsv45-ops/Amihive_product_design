package ecommerce_backend.dto;

import java.util.List;

import ecommerce_backend.dto.CartDtos.CartResponse;

public class BundleDtos {

    private BundleDtos() {
    }

    // ---------------- requests ----------------

    // POST /api/bundles/add-to-cart
    public record BundleAddRequest(List<Long> productIds) {
    }

    // POST /api/admin/bundles/products/{productId}
    public record AddLinkRequest(Long relatedProductId) {
    }

    // ---------------- customer responses ----------------

    public record BundleItem(
            Long productId,
            String name,
            String brand,
            String imageUrl,
            double price,
            Double mrp,
            Integer discountPercent,
            boolean inStock,
            int availableStock,
            boolean purchasable) {
    }

    // source: ADMIN (links set by admin), CATEGORY (same category fallback), NONE
    public record BundleResponse(
            BundleItem mainProduct,
            List<BundleItem> items,
            String source,
            int bundleItemCount,
            double totalPrice,
            double totalMrp,
            double totalSavings) {
    }

    public record BundleAddResponse(
            List<String> added,
            List<String> alreadyInCart,
            List<String> unavailable,
            CartResponse cart) {
    }

    // ---------------- admin responses ----------------

    public record AdminBundleLink(
            Long linkId,
            Long relatedProductId,
            String name,
            String sku,
            String imageUrl,
            Double price,
            Integer stock,
            String status,
            Integer sortOrder) {
    }

    public record AdminBundleView(
            Long productId,
            String productName,
            int maxLinks,
            List<AdminBundleLink> links) {
    }
}