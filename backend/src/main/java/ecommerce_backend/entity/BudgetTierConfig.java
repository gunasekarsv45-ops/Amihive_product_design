package ecommerce_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "budget_tiers")
public class BudgetTierConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String label;

    private Double minPrice = 0.0;

    // null = no upper cap
    private Double maxPrice;

    private Integer sortOrder = 0;

    private Boolean active = true;

    public BudgetTierConfig() {
    }

    public Long getId() { return id; }
    public String getLabel() { return label; }
    public Double getMinPrice() { return minPrice; }
    public Double getMaxPrice() { return maxPrice; }
    public Integer getSortOrder() { return sortOrder; }
    public Boolean getActive() { return active; }
}