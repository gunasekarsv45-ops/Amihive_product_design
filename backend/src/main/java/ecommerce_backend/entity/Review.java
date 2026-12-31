package ecommerce_backend.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "reviews",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"user_id", "product_id"}
        )
    }
)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    private Integer rating;

    private String title;

    private String comment;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    /*
     * Review status:
     * PUBLISHED (default, reviews are auto-published)
     * PENDING
     * FLAGGED
     * REJECTED
     */
    private String status = "PUBLISHED";

    /*
     * Admin/merchant response to the review.
     */
    private String merchantReply;

    private LocalDateTime repliedAt;

    /*
     * City shown as "Verified Purchase (City)" on the storefront.
     * Optional.
     */
    private String reviewerCity;

    /*
     * Customer photos attached to the review (Cloudinary URLs).
     * Stored in the review_images table, in the order uploaded.
     * The first image is used as the main review image.
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "review_images",
        joinColumns = @JoinColumn(name = "review_id")
    )
    @Column(name = "image_url", length = 1000)
    @OrderColumn(name = "position")
    private List<String> images = new ArrayList<>();

    public Review() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMerchantReply() {
        return merchantReply;
    }

    public void setMerchantReply(String merchantReply) {
        this.merchantReply = merchantReply;
    }

    public LocalDateTime getRepliedAt() {
        return repliedAt;
    }

    public void setRepliedAt(LocalDateTime repliedAt) {
        this.repliedAt = repliedAt;
    }

    public String getReviewerCity() {
        return reviewerCity;
    }

    public void setReviewerCity(String reviewerCity) {
        this.reviewerCity = reviewerCity;
    }

    public List<String> getImages() {
        return images;
    }

    /*
     * Replaces the contents of the managed collection
     * (keeps the same list instance so Hibernate tracks the change).
     */
    public void setImages(List<String> newImages) {

        List<String> copy = newImages == null
                ? new ArrayList<>()
                : new ArrayList<>(newImages);

        if (this.images == null) {
            this.images = new ArrayList<>();
        }

        this.images.clear();
        this.images.addAll(copy);
    }
}