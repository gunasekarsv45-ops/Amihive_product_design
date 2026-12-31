package ecommerce_backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "subcategories")
public class Subcategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String catalogSection;

    private String catalogSubPath;

    private String description;

    @ManyToOne
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // Not stored in the database. SubcategoryService fills it with the
    // live count of Published, non-archived products in this subcategory.
    @Transient
    private Long productCount = 0L;

    public Subcategory() {
    }

    public Subcategory(
            String name,
            String catalogSection,
            String catalogSubPath,
            String description,
            Category category) {

        this.name = name;
        this.catalogSection = catalogSection;
        this.catalogSubPath = catalogSubPath;
        this.description = description;
        this.category = category;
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

    public String getCatalogSection() {
        return catalogSection;
    }

    public void setCatalogSection(String catalogSection) {
        this.catalogSection = catalogSection;
    }

    public String getCatalogSubPath() {
        return catalogSubPath;
    }

    public void setCatalogSubPath(String catalogSubPath) {
        this.catalogSubPath = catalogSubPath;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public Long getProductCount() {
        return productCount;
    }

    public void setProductCount(Long productCount) {
        this.productCount = productCount;
    }
}