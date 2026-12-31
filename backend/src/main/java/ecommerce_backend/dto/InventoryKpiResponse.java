package ecommerce_backend.dto;

public class InventoryKpiResponse {

    private long totalSkus;
    private long inStock;
    private long lowStock;
    private long outOfStock;
    private long incomingStock;
    private double inventoryValue;

    // =========================================================
    // TREND (compared with 7 days ago)
    // null = trend not available for that metric
    // =========================================================

    private KpiTrend totalSkusTrend;
    private KpiTrend inStockTrend;
    private KpiTrend lowStockTrend;
    private KpiTrend outOfStockTrend;
    private KpiTrend incomingStockTrend;
    private KpiTrend inventoryValueTrend;

    private String comparisonLabel = "vs last 7 days";

    public InventoryKpiResponse() {}

    public InventoryKpiResponse(long totalSkus, long inStock, long lowStock,
                                 long outOfStock, long incomingStock, double inventoryValue) {
        this.totalSkus = totalSkus;
        this.inStock = inStock;
        this.lowStock = lowStock;
        this.outOfStock = outOfStock;
        this.incomingStock = incomingStock;
        this.inventoryValue = inventoryValue;
    }

    public long getTotalSkus() { return totalSkus; }
    public void setTotalSkus(long totalSkus) { this.totalSkus = totalSkus; }

    public long getInStock() { return inStock; }
    public void setInStock(long inStock) { this.inStock = inStock; }

    public long getLowStock() { return lowStock; }
    public void setLowStock(long lowStock) { this.lowStock = lowStock; }

    public long getOutOfStock() { return outOfStock; }
    public void setOutOfStock(long outOfStock) { this.outOfStock = outOfStock; }

    public long getIncomingStock() { return incomingStock; }
    public void setIncomingStock(long incomingStock) { this.incomingStock = incomingStock; }

    public double getInventoryValue() { return inventoryValue; }
    public void setInventoryValue(double inventoryValue) { this.inventoryValue = inventoryValue; }

    public KpiTrend getTotalSkusTrend() { return totalSkusTrend; }
    public void setTotalSkusTrend(KpiTrend totalSkusTrend) { this.totalSkusTrend = totalSkusTrend; }

    public KpiTrend getInStockTrend() { return inStockTrend; }
    public void setInStockTrend(KpiTrend inStockTrend) { this.inStockTrend = inStockTrend; }

    public KpiTrend getLowStockTrend() { return lowStockTrend; }
    public void setLowStockTrend(KpiTrend lowStockTrend) { this.lowStockTrend = lowStockTrend; }

    public KpiTrend getOutOfStockTrend() { return outOfStockTrend; }
    public void setOutOfStockTrend(KpiTrend outOfStockTrend) { this.outOfStockTrend = outOfStockTrend; }

    public KpiTrend getIncomingStockTrend() { return incomingStockTrend; }
    public void setIncomingStockTrend(KpiTrend incomingStockTrend) { this.incomingStockTrend = incomingStockTrend; }

    public KpiTrend getInventoryValueTrend() { return inventoryValueTrend; }
    public void setInventoryValueTrend(KpiTrend inventoryValueTrend) { this.inventoryValueTrend = inventoryValueTrend; }

    public String getComparisonLabel() { return comparisonLabel; }
    public void setComparisonLabel(String comparisonLabel) { this.comparisonLabel = comparisonLabel; }
}