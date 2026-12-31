package ecommerce_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class NotifyMeDtos {

    private NotifyMeDtos() {
    }

    // Button state on the product page
    public record NotifyStatus(
            Long productId,
            boolean subscribed,
            boolean inStock) {
    }

    // Result of tapping Notify Me (created = false means already on the list)
    public record SubscribeResult(
            NotifyStatus status,
            boolean created) {
    }

    // "My alerts" list
    public record MyAlert(
            Long productId,
            String productName,
            String productImage,
            boolean inStock,
            LocalDateTime subscribedAt) {
    }

    // ---------------- admin ----------------

    public record ProductDemand(
            Long productId,
            String productName,
            String sku,
            String productImage,
            Integer stock,
            long waiting,
            long notified) {
    }

    public record DemandSummary(
            long totalWaiting,
            int productCount,
            List<ProductDemand> products) {
    }

    public record ProcessResult(
            int notified) {
    }
}