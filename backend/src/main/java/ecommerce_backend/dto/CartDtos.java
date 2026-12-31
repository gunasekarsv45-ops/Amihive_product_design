package ecommerce_backend.dto;

import java.util.List;

public class CartDtos {

    private CartDtos() {
    }

    public record AddToCartRequest(Long productId, Integer quantity) {
    }

    public record UpdateQuantityRequest(Integer quantity) {
    }

    public record CouponRequest(String code) {
    }

    public record CartLine(
            Long cartItemId,
            Long productId,
            String name,
            String brand,
            String category,
            String variant,
            String sku,
            String imageUrl,
            double unitPrice,
            Double mrp,
            Integer discountPercent,
            int quantity,
            double lineTotal,
            int availableStock,
            int maxQuantity,
            boolean inStock,
            boolean purchasable,
            String issue) {
    }

    public record CartResponse(
            List<CartLine> items,
            int itemCount,
            double subtotal,
            double offerSavings,
            String couponCode,
            boolean couponApplied,
            String couponMessage,
            double couponDiscount,
            double totalSavings,
            double deliveryCharge,
            double freeDeliveryThreshold,
            double amountToFreeDelivery,
            double tax,
            double total,
            boolean hasIssues) {
    }
}