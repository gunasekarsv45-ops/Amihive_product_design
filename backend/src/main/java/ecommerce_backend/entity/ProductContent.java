package ecommerce_backend.entity;

import java.util.List;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "product_content")
public class ProductContent {

    /** icon = Material Symbols name, e.g. "hourglass_top" */
    public record Spec(String label, String value, String description, String icon) {}

    public record Stat(String value, String label) {}

    public record Option(String label, String swatch) {}

    /** type = "swatch" (colour dots) or "text" (pill buttons) */
    public record OptionGroup(String name, String selected, String selectedLabel,
                              String type, List<Option> options) {}

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false, unique = true)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Product product;

    // ---------- header / title area ----------
    private String eyebrow;
    private String tagline;
    private String badge;
    private String shortSpec;
    private String manufactureNote;
    private String breadcrumb;

    // ---------- specification section ----------
    private String specHeading;

    @Column(length = 1000)
    private String specSubtitle;

    @Column(length = 2000)
    private String specImageUrl;

    private String specImageCaption;

    // ---------- craft story ----------
    private String storyEyebrow;
    private String storyTitle;

    @Column(length = 2000)
    private String storyBody;

    @Column(length = 1000)
    private String storyQuote;

    private String storyQuoteAuthor;

    @Column(length = 2000)
    private String storyImageUrl;

    private String storyChapter;

    // ---------- lists (jsonb) ----------
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> galleryImages;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<Spec> specs;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<Stat> storyStats;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<OptionGroup> optionGroups;

    public ProductContent() {
    }

    public Long getId() { return id; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public String getEyebrow() { return eyebrow; }
    public void setEyebrow(String eyebrow) { this.eyebrow = eyebrow; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getShortSpec() { return shortSpec; }
    public void setShortSpec(String shortSpec) { this.shortSpec = shortSpec; }

    public String getManufactureNote() { return manufactureNote; }
    public void setManufactureNote(String manufactureNote) { this.manufactureNote = manufactureNote; }

    public String getBreadcrumb() { return breadcrumb; }
    public void setBreadcrumb(String breadcrumb) { this.breadcrumb = breadcrumb; }

    public String getSpecHeading() { return specHeading; }
    public void setSpecHeading(String specHeading) { this.specHeading = specHeading; }

    public String getSpecSubtitle() { return specSubtitle; }
    public void setSpecSubtitle(String specSubtitle) { this.specSubtitle = specSubtitle; }

    public String getSpecImageUrl() { return specImageUrl; }
    public void setSpecImageUrl(String specImageUrl) { this.specImageUrl = specImageUrl; }

    public String getSpecImageCaption() { return specImageCaption; }
    public void setSpecImageCaption(String specImageCaption) { this.specImageCaption = specImageCaption; }

    public String getStoryEyebrow() { return storyEyebrow; }
    public void setStoryEyebrow(String storyEyebrow) { this.storyEyebrow = storyEyebrow; }

    public String getStoryTitle() { return storyTitle; }
    public void setStoryTitle(String storyTitle) { this.storyTitle = storyTitle; }

    public String getStoryBody() { return storyBody; }
    public void setStoryBody(String storyBody) { this.storyBody = storyBody; }

    public String getStoryQuote() { return storyQuote; }
    public void setStoryQuote(String storyQuote) { this.storyQuote = storyQuote; }

    public String getStoryQuoteAuthor() { return storyQuoteAuthor; }
    public void setStoryQuoteAuthor(String storyQuoteAuthor) { this.storyQuoteAuthor = storyQuoteAuthor; }

    public String getStoryImageUrl() { return storyImageUrl; }
    public void setStoryImageUrl(String storyImageUrl) { this.storyImageUrl = storyImageUrl; }

    public String getStoryChapter() { return storyChapter; }
    public void setStoryChapter(String storyChapter) { this.storyChapter = storyChapter; }

    public List<String> getGalleryImages() { return galleryImages; }
    public void setGalleryImages(List<String> galleryImages) { this.galleryImages = galleryImages; }

    public List<Spec> getSpecs() { return specs; }
    public void setSpecs(List<Spec> specs) { this.specs = specs; }

    public List<Stat> getStoryStats() { return storyStats; }
    public void setStoryStats(List<Stat> storyStats) { this.storyStats = storyStats; }

    public List<OptionGroup> getOptionGroups() { return optionGroups; }
    public void setOptionGroups(List<OptionGroup> optionGroups) { this.optionGroups = optionGroups; }
}