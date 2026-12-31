package ecommerce_backend.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================================================
    // PRODUCT MANAGEMENT FIELDS
    // =========================================================

    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Double price;

    /*
     * Original list price (strike-through price on storefront cards).
     * Optional - null means "no strike-through price".
     */
    private Double mrp;

    private String category;

    private String brand;

    private String catalogPath;

    private String sku;

    private String variant;

    /*
     * Product publication status:
     * Draft / Published / Archived
     *
     * This is separate from inventory stock status.
     */
    private String status = "Draft";

    // =========================================================
    // INVENTORY FIELDS
    // =========================================================

    private Integer stock;

    /*
     * Primary (first) image. Kept for product cards, inventory lists
     * and every older caller.
     */
    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    /*
     * All gallery images, one URL per line (first line = primary image).
     * null  = never set (older products)
     * ""    = images were explicitly cleared
     * Exposed to the API through getImages()/setImages().
     */
    @Column(name = "images_data", columnDefinition = "TEXT")
    private String imagesData;

    private Integer reorderLevel = 10;

    private Integer reserved = 0;

    private Integer incoming = 0;

    private Boolean archived = false;

    private LocalDateTime updatedAt = LocalDateTime.now();

    /*
     * Creation timestamp - used for the "Total SKUs" trend
     * (how many products existed 7 days ago).
     * Legacy rows created before this column existed stay null.
     */
    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // =========================================================
    // RELATIONSHIPS
    // =========================================================

    @ManyToOne
    @JoinColumn(name = "supplier_id")
    private Supplier supplier;

    @ManyToOne
    @JoinColumn(name = "warehouse_id")
    private Warehouse warehouse;

    // =========================================================
    // CONSTRUCTORS
    // =========================================================

    public Product() {
    }

    public Product(String name, String description, Double price,
                   String category, Integer stock, String imageUrl) {

        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.stock = stock;
        this.imageUrl = imageUrl;
    }

    public Product(String name, String description, Double price,
                   String category, Integer stock, String imageUrl,
                   Integer reorderLevel) {

        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.stock = stock;
        this.imageUrl = imageUrl;
        this.reorderLevel = reorderLevel;
    }

    // =========================================================
    // GETTERS AND SETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Double getMrp() {
        return mrp;
    }

    public void setMrp(Double mrp) {
        this.mrp = mrp;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getCatalogPath() {
        return catalogPath;
    }

    public void setCatalogPath(String catalogPath) {
        this.catalogPath = catalogPath;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getVariant() {
        return variant;
    }

    public void setVariant(String variant) {
        this.variant = variant;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    /*
     * Gallery images as a list (never null).
     */
    public List<String> getImages() {

        List<String> out = new ArrayList<>();

        if (imagesData == null || imagesData.isBlank()) {
            return out;
        }

        for (String line : imagesData.split("\n")) {

            String url = line.trim();

            if (!url.isEmpty()) {
                out.add(url);
            }
        }

        return out;
    }

    /*
     * Replaces the gallery images. null = "not provided",
     * an empty list = "clear all images".
     */
    public void setImages(List<String> images) {

        if (images == null) {
            this.imagesData = null;
            return;
        }

        this.imagesData = images.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .collect(Collectors.joining("\n"));
    }

    /*
     * True when a gallery image list was provided (even an empty one).
     * Used by ProductService.updateProduct to decide whether to touch images.
     */
    public boolean hasImages() {
        return imagesData != null;
    }

    public Integer getReorderLevel() {
        return reorderLevel;
    }

    public void setReorderLevel(Integer reorderLevel) {
        this.reorderLevel = reorderLevel;
    }

    public Integer getReserved() {
        return reserved;
    }

    public void setReserved(Integer reserved) {
        this.reserved = reserved;
    }

    public Integer getIncoming() {
        return incoming;
    }

    public void setIncoming(Integer incoming) {
        this.incoming = incoming;
    }

    public Boolean getArchived() {
        return archived;
    }

    public void setArchived(Boolean archived) {
        this.archived = archived;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Supplier getSupplier() {
        return supplier;
    }

    public void setSupplier(Supplier supplier) {
        this.supplier = supplier;
    }

    public Warehouse getWarehouse() {
        return warehouse;
    }

    public void setWarehouse(Warehouse warehouse) {
        this.warehouse = warehouse;
    }
}