package ecommerce_backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "vendor_purchase_order_items")
public class VendorPurchaseOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "purchase_order_id", nullable = false)
    private VendorPurchaseOrder purchaseOrder;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    private Integer orderedQty;

    /** Total units delivered by the vendor (good + defective). */
    private Integer receivedQty = 0;

    /** Delivered units that were defective and returned to the vendor. */
    private Integer returnedQty = 0;

    /** Taken from the product price when the PO is created. */
    @Column(precision = 14, scale = 2)
    private BigDecimal unitPrice;

    public VendorPurchaseOrderItem() {}

    /** Calculated: received - returned (units kept and billed). */
    public int getAcceptedQty() {
        return getReceivedQty() - getReturnedQty();
    }

    /** Calculated: ordered - accepted (defective units must be replaced). */
    public int getPendingQty() {
        int ordered = orderedQty == null ? 0 : orderedQty;
        return ordered - getAcceptedQty();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public VendorPurchaseOrder getPurchaseOrder() { return purchaseOrder; }
    public void setPurchaseOrder(VendorPurchaseOrder purchaseOrder) { this.purchaseOrder = purchaseOrder; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Integer getOrderedQty() { return orderedQty; }
    public void setOrderedQty(Integer orderedQty) { this.orderedQty = orderedQty; }

    public Integer getReceivedQty() { return receivedQty == null ? 0 : receivedQty; }
    public void setReceivedQty(Integer receivedQty) { this.receivedQty = receivedQty; }

    public Integer getReturnedQty() { return returnedQty == null ? 0 : returnedQty; }
    public void setReturnedQty(Integer returnedQty) { this.returnedQty = returnedQty; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
}