package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class InventoryResponse {

    private Long id;
    private String name;      // product name
    private String sku;
    private String variant;
    private String imageUrl;
    private String category;

    private Integer available; // maps from Product.stock
    private Integer reserved;
    private Integer incoming;
    private Integer reorderLevel;

    private String supplierName;
    private String warehouseName;

    private String status;     // "In Stock" / "Low Stock" / "Out of Stock" / "Archived"
    private Boolean archived;
    private LocalDateTime updatedAt;

    public InventoryResponse() {}

    public InventoryResponse(Long id, String name, String sku, String variant, String imageUrl,
                              String category, Integer available, Integer reserved, Integer incoming,
                              Integer reorderLevel, String supplierName, String warehouseName,
                              String status, Boolean archived, LocalDateTime updatedAt) {
        this.id = id;
        this.name = name;
        this.sku = sku;
        this.variant = variant;
        this.imageUrl = imageUrl;
        this.category = category;
        this.available = available;
        this.reserved = reserved;
        this.incoming = incoming;
        this.reorderLevel = reorderLevel;
        this.supplierName = supplierName;
        this.warehouseName = warehouseName;
        this.status = status;
        this.archived = archived;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getVariant() { return variant; }
    public void setVariant(String variant) { this.variant = variant; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Integer getAvailable() { return available; }
    public void setAvailable(Integer available) { this.available = available; }

    public Integer getReserved() { return reserved; }
    public void setReserved(Integer reserved) { this.reserved = reserved; }

    public Integer getIncoming() { return incoming; }
    public void setIncoming(Integer incoming) { this.incoming = incoming; }

    public Integer getReorderLevel() { return reorderLevel; }
    public void setReorderLevel(Integer reorderLevel) { this.reorderLevel = reorderLevel; }

    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }

    public String getWarehouseName() { return warehouseName; }
    public void setWarehouseName(String warehouseName) { this.warehouseName = warehouseName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getArchived() { return archived; }
    public void setArchived(Boolean archived) { this.archived = archived; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}