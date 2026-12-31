package ecommerce_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "offers")
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DiscountType discountType;

    @Column(nullable = false)
    private Double discountValue;

    @Column(nullable = false)
    private LocalDateTime startDate;

    @Column(nullable = false)
    private LocalDateTime endDate;

    /*
     * Product is optional.
     *
     * Coupons from Admin Dashboard are cart/order level.
     * Product-specific offers can still use this field.
     */
    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(unique = true)
    private String couponCode;

    @Column(nullable = false)
    private Double minOrderValue = 0.0;

    private Integer usageLimit;

    @Column(nullable = false)
    private Integer usageCount = 0;

    /*
     * Customer audience:
     * ALL_CUSTOMERS
     * NEW_CUSTOMERS
     * REPEAT_CUSTOMERS
     * VIP_CUSTOMERS
     */
    @Column(length = 50)
    private String audience = "ALL_CUSTOMERS";

    /*
     * true  = Paused
     * false = normal date-based status
     */
    @Column(nullable = false)
    private boolean paused = false;

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public DiscountType getDiscountType() {
        return discountType;
    }

    public Double getDiscountValue() {
        return discountValue;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }

    public Product getProduct() {
        return product;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public Double getMinOrderValue() {
        return minOrderValue;
    }

    public Integer getUsageLimit() {
        return usageLimit;
    }

    public Integer getUsageCount() {
        return usageCount;
    }

    public String getAudience() {
        return audience;
    }

    public boolean isPaused() {
        return paused;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setDiscountType(DiscountType discountType) {
        this.discountType = discountType;
    }

    public void setDiscountValue(Double discountValue) {
        this.discountValue = discountValue;
    }

    public void setStartDate(LocalDateTime startDate) {
        this.startDate = startDate;
    }

    public void setEndDate(LocalDateTime endDate) {
        this.endDate = endDate;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    public void setMinOrderValue(Double minOrderValue) {
        this.minOrderValue = minOrderValue;
    }

    public void setUsageLimit(Integer usageLimit) {
        this.usageLimit = usageLimit;
    }

    public void setUsageCount(Integer usageCount) {
        this.usageCount = usageCount;
    }

    public void setAudience(String audience) {
        this.audience = audience;
    }

    public void setPaused(boolean paused) {
        this.paused = paused;
    }
}