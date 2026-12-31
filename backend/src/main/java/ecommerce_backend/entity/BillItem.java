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
@Table(name = "bill_items")
public class BillItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bill_id", nullable = false)
    private Bill bill;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    /** Units delivered by the vendor in this delivery (good + defective). */
    private Integer receivedQty;

    /** Defective units returned to the vendor (not billed). */
    private Integer defectiveQty = 0;

    @Column(precision = 14, scale = 2)
    private BigDecimal unitPrice;

    /** unitPrice x billed qty (received - defective). */
    @Column(precision = 14, scale = 2)
    private BigDecimal lineTotal;

    public BillItem() {}

    /** Calculated: received - defective. */
    public int getBilledQty() {
        int received = receivedQty == null ? 0 : receivedQty;
        return received - getDefectiveQty();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Bill getBill() { return bill; }
    public void setBill(Bill bill) { this.bill = bill; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Integer getReceivedQty() { return receivedQty; }
    public void setReceivedQty(Integer receivedQty) { this.receivedQty = receivedQty; }

    public Integer getDefectiveQty() { return defectiveQty == null ? 0 : defectiveQty; }
    public void setDefectiveQty(Integer defectiveQty) { this.defectiveQty = defectiveQty; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
}