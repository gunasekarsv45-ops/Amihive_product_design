package ecommerce_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/*
 * Editorial content blocks for the customer pages and header.
 * section: material_spotlight | integrity_pillars | trust_bar | announcement
 *          plp_hero | plp_editorial | plp_filter_movement | plp_filter_strap
 *
 * linkKey format: "category:Watches" or "q:automatic" (a plain value = keyword)
 */
@Entity
@Table(name = "home_content")
public class HomeContent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60)
    private String section;

    private Integer sortOrder = 0;

    @Column(length = 60)
    private String icon;

    @Column(length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(length = 2000)
    private String imageUrl;

    @Column(length = 100)
    private String tag;

    @Column(length = 60)
    private String statOneLabel;

    @Column(length = 60)
    private String statOneValue;

    @Column(length = 60)
    private String statTwoLabel;

    @Column(length = 60)
    private String statTwoValue;

    @Column(length = 60)
    private String ctaText;

    @Column(length = 200)
    private String linkKey;

    private Boolean active = true;

    public HomeContent() {
    }

    public Long getId() { return id; }
    public String getSection() { return section; }
    public Integer getSortOrder() { return sortOrder; }
    public String getIcon() { return icon; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getImageUrl() { return imageUrl; }
    public String getTag() { return tag; }
    public String getStatOneLabel() { return statOneLabel; }
    public String getStatOneValue() { return statOneValue; }
    public String getStatTwoLabel() { return statTwoLabel; }
    public String getStatTwoValue() { return statTwoValue; }
    public String getCtaText() { return ctaText; }
    public String getLinkKey() { return linkKey; }
    public Boolean getActive() { return active; }

    public void setSection(String section) { this.section = section; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public void setIcon(String icon) { this.icon = icon; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setTag(String tag) { this.tag = tag; }
    public void setActive(Boolean active) { this.active = active; }
}