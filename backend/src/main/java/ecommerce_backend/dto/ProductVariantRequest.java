package ecommerce_backend.dto;

import ecommerce_backend.entity.ProductVariant;

public class ProductVariantRequest {

    private String color;
    private String size;
    private Integer stock;
    private String sku;
    private String imageUrl;

    public ProductVariantRequest() {
    }

    // The product is set by the service from the {productId} path variable
    public ProductVariant toEntity() {

        ProductVariant variant = new ProductVariant();

        variant.setColor(color);
        variant.setSize(size);
        variant.setStock(stock);
        variant.setSku(sku);
        variant.setImageUrl(imageUrl);

        return variant;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}