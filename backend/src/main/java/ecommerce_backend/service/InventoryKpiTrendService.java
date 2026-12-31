package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.InventoryKpiResponse;
import ecommerce_backend.dto.KpiTrend;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.PurchaseOrder;
import ecommerce_backend.entity.StockMovement;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.PurchaseOrderRepository;
import ecommerce_backend.repository.StockMovementRepository;

/**
 * Calculates inventory KPI trends (current vs 7 days ago) purely from DB data.
 *
 * - Products that did not exist 7 days ago are excluded from the old snapshot
 *   (uses Product.createdAt; null createdAt = legacy row, assumed to exist).
 * - Stock 7 days ago = current stock - sum of stock movements of the last 7 days.
 * - Incoming 7 days ago = current incoming - purchase orders created in the last 7 days.
 * - Inventory value 7 days ago uses the current price (no price history is stored).
 */
@Service
public class InventoryKpiTrendService {

    public static final int COMPARISON_DAYS = 7;
    public static final String COMPARISON_LABEL = "vs last 7 days";

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public InventoryKpiTrendService(
            ProductRepository productRepository,
            StockMovementRepository stockMovementRepository,
            PurchaseOrderRepository purchaseOrderRepository) {

        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
    }

    private record Snapshot(
            long total,
            long inStock,
            long lowStock,
            long outOfStock,
            long incoming,
            double value) {
    }

    /**
     * Fills all trend fields + comparisonLabel on the given response.
     */
    public void applyTrends(InventoryKpiResponse response) {

        LocalDateTime cutoff = LocalDateTime.now().minusDays(COMPARISON_DAYS);

        List<Product> products = productRepository.findAll();

        Map<Long, Integer> stockDeltaSince = new HashMap<>();

        for (StockMovement m : stockMovementRepository.findByCreatedAtAfter(cutoff)) {

            if (m.getProduct() == null
                    || m.getProduct().getId() == null
                    || m.getQuantityChange() == null) {
                continue;
            }

            stockDeltaSince.merge(
                    m.getProduct().getId(),
                    m.getQuantityChange(),
                    Integer::sum
            );
        }

        Map<Long, Integer> incomingAddedSince = new HashMap<>();

        for (PurchaseOrder po : purchaseOrderRepository.findByCreatedAtAfter(cutoff)) {

            if (po.getProduct() == null
                    || po.getProduct().getId() == null
                    || po.getQuantity() == null) {
                continue;
            }

            incomingAddedSince.merge(
                    po.getProduct().getId(),
                    po.getQuantity(),
                    Integer::sum
            );
        }

        Snapshot now = snapshot(products, cutoff, stockDeltaSince, incomingAddedSince, false);
        Snapshot before = snapshot(products, cutoff, stockDeltaSince, incomingAddedSince, true);

        response.setTotalSkusTrend(KpiTrend.of(now.total(), before.total()));
        response.setInStockTrend(KpiTrend.of(now.inStock(), before.inStock()));
        response.setLowStockTrend(KpiTrend.of(now.lowStock(), before.lowStock()));
        response.setOutOfStockTrend(KpiTrend.of(now.outOfStock(), before.outOfStock()));
        response.setIncomingStockTrend(KpiTrend.of(now.incoming(), before.incoming()));
        response.setInventoryValueTrend(KpiTrend.of(now.value(), before.value()));
        response.setComparisonLabel(COMPARISON_LABEL);
    }

    private Snapshot snapshot(
            List<Product> products,
            LocalDateTime cutoff,
            Map<Long, Integer> stockDeltaSince,
            Map<Long, Integer> incomingAddedSince,
            boolean historical) {

        long total = 0;
        long inStock = 0;
        long lowStock = 0;
        long outOfStock = 0;
        long incomingCount = 0;
        double value = 0;

        for (Product p : products) {

            if (historical
                    && p.getCreatedAt() != null
                    && !p.getCreatedAt().isBefore(cutoff)) {
                // product did not exist 7 days ago
                continue;
            }

            int stock = p.getStock() != null ? p.getStock() : 0;
            int incoming = p.getIncoming() != null ? p.getIncoming() : 0;

            if (historical) {
                stock = Math.max(0, stock - stockDeltaSince.getOrDefault(p.getId(), 0));
                incoming = Math.max(0, incoming - incomingAddedSince.getOrDefault(p.getId(), 0));
            }

            // same rule as ProductService.getInventoryKpis: incoming counts all products
            if (incoming > 0) {
                incomingCount++;
            }

            if (Boolean.TRUE.equals(p.getArchived())) {
                continue;
            }

            total++;

            double price = p.getPrice() != null ? p.getPrice() : 0;
            value += price * stock;

            if (stock <= 0) {
                outOfStock++;
            } else if (p.getReorderLevel() != null && stock <= p.getReorderLevel()) {
                lowStock++;
            } else {
                inStock++;
            }
        }

        return new Snapshot(total, inStock, lowStock, outOfStock, incomingCount, value);
    }
}