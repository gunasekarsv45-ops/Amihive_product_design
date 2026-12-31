package ecommerce_backend.dto;

public class OrderItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String imageUrl;
    private Integer quantity;
    private Double price;
    private String variant;
    private String sku;

    public OrderItemResponse() {
    }

    // Old constructor kept so existing callers still compile
    public OrderItemResponse(
            Long id,
            Long productId,
            String productName,
            String imageUrl,
            Integer quantity,
            Double price) {

        this(id, productId, productName, imageUrl, quantity, price, null, null);
    }

    public OrderItemResponse(
            Long id,
            Long productId,
            String productName,
            String imageUrl,
            Integer quantity,
            Double price,
            String variant,
            String sku) {

        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.imageUrl = imageUrl;
        this.quantity = quantity;
        this.price = price;
        this.variant = variant;
        this.sku = sku;
    }

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public Double getPrice() {
        return price;
    }

    public String getVariant() {
        return variant;
    }

    public String getSku() {
        return sku;
    }
}