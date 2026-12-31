package ecommerce_backend.entity;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonAlias;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "brands",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = "name")
    }
)
public class Brand {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 1000)
    @JsonAlias({"tagline", "brandTagline"})
    private String description;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    // Brand Code / SKU Prefix
    @Column(name = "code", length = 50)
    @JsonAlias({"skuPrefix", "brandCode"})
    private String code;

    @Column(name = "primary_category", length = 150)
    @JsonAlias({"category", "primaryCatalogCategory"})
    private String primaryCategory;

    @Column(name = "country_of_origin", length = 100)
    @JsonAlias({"country", "origin"})
    private String countryOfOrigin;

    @Column(name = "status", length = 20)
    @JsonAlias({"brandStatus"})
    private String status = "Active";

    @Column(name = "badge_color", length = 20)
    @JsonAlias({"badgeColour", "brandBadgeColor", "color"})
    private String badgeColor;

    // Brand Editions / Series / Variants
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "brand_editions", joinColumns = @JoinColumn(name = "brand_id"))
    @Column(name = "edition")
    @JsonAlias({"series", "variants"})
    private List<String> editions = new ArrayList<>();

    // Computed on read - not stored in DB
    @Transient
    private Long productCount = 0L;

    @Transient
    private Integer seriesCount = 0;

    public Brand() {
    }

    public Brand(String name, String description) {
        this.name = name;
        this.description = description;
    }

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

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getPrimaryCategory() {
        return primaryCategory;
    }

    public void setPrimaryCategory(String primaryCategory) {
        this.primaryCategory = primaryCategory;
    }

    public String getCountryOfOrigin() {
        return countryOfOrigin;
    }

    public void setCountryOfOrigin(String countryOfOrigin) {
        this.countryOfOrigin = countryOfOrigin;
    }

    // Legacy rows created before this column existed are treated as Active
    public String getStatus() {
        return (status == null || status.isBlank()) ? "Active" : status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getBadgeColor() {
        return badgeColor;
    }

    public void setBadgeColor(String badgeColor) {
        this.badgeColor = badgeColor;
    }

    public List<String> getEditions() {
        return editions;
    }

    public void setEditions(List<String> editions) {
        this.editions = (editions == null) ? new ArrayList<>() : editions;
    }

    public Long getProductCount() {
        return productCount;
    }

    public void setProductCount(Long productCount) {
        this.productCount = productCount;
    }

    public Integer getSeriesCount() {
        return seriesCount;
    }

    public void setSeriesCount(Integer seriesCount) {
        this.seriesCount = seriesCount;
    }
}