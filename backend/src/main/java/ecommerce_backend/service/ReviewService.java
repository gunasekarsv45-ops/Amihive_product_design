package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

import org.springframework.stereotype.Service;

import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.Review;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ReviewRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class ReviewService {

    private static final int MAX_REVIEW_IMAGES = 5;
    private static final int MAX_IMAGE_URL_LENGTH = 1000;

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // ============================================================
    // CUSTOMER
    // ============================================================

    /**
     * Add a new review without photos (kept for compatibility).
     */
    public Review addReview(
            Long userId,
            Long productId,
            Integer rating,
            String title,
            String comment) {

        return addReview(
                userId,
                productId,
                rating,
                title,
                comment,
                null);
    }

    /**
     * Add a new review with optional photos.
     * New reviews are published immediately (no admin approval).
     */
    public Review addReview(
            Long userId,
            Long productId,
            Integer rating,
            String title,
            String comment,
            List<String> images) {

        validateRating(rating);

        List<String> cleanImages = normalizeImages(images);

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        if (reviewRepository.existsByUserIdAndProductId(
                userId, productId)) {

            throw new RuntimeException(
                    "You have already reviewed this product");
        }

        Review review = new Review();

        review.setUser(user);
        review.setProduct(product);
        review.setRating(rating);
        review.setTitle(title);
        review.setComment(comment);
        review.setImages(cleanImages);

        // Reviews are auto-published immediately.
        review.setStatus("PUBLISHED");

        LocalDateTime now = LocalDateTime.now();

        review.setCreatedAt(now);
        review.setUpdatedAt(now);

        return reviewRepository.save(review);
    }

    /**
     * Get published reviews for a product.
     */
    public List<Review> getProductReviews(Long productId) {

        return reviewRepository
                .findByProductIdAndStatusOrderByCreatedAtDesc(
                        productId,
                        "PUBLISHED");
    }

    /**
     * Get current user's review for a product.
     */
    public Review getUserReview(
            Long userId,
            Long productId) {

        return reviewRepository
                .findByUserIdAndProductId(userId, productId)
                .orElse(null);
    }

    /**
     * Update customer's own review without touching photos
     * (kept for compatibility).
     */
    public Review updateReview(
            Long reviewId,
            Long userId,
            Integer rating,
            String title,
            String comment) {

        return updateReview(
                reviewId,
                userId,
                rating,
                title,
                comment,
                null);
    }

    /**
     * Update customer's own review.
     *
     * images == null  -> keep existing photos
     * images == []    -> remove all photos
     * images == [...] -> replace photos
     *
     * Edited reviews stay published. If admin had flagged or
     * rejected the review, it keeps that status.
     */
    public Review updateReview(
            Long reviewId,
            Long userId,
            Integer rating,
            String title,
            String comment,
            List<String> images) {

        validateRating(rating);

        Review review = getReview(reviewId);

        if (review.getUser() == null ||
                !review.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "You are not allowed to update this review");
        }

        review.setRating(rating);
        review.setTitle(title);
        review.setComment(comment);

        if (images != null) {
            review.setImages(normalizeImages(images));
        }

        String currentStatus = review.getStatus();

        if (!"FLAGGED".equalsIgnoreCase(currentStatus)
                && !"REJECTED".equalsIgnoreCase(currentStatus)) {

            review.setStatus("PUBLISHED");
        }

        review.setUpdatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    /**
     * Delete customer's own review.
     */
    public void deleteReview(
            Long reviewId,
            Long userId) {

        Review review = getReview(reviewId);

        if (review.getUser() == null ||
                !review.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "You are not allowed to delete this review");
        }

        reviewRepository.delete(review);
    }

    /**
     * Get average rating of published reviews.
     */
    public Double getAverageRating(Long productId) {

        Double average =
                reviewRepository.getAveragePublishedRating(productId);

        if (average == null) {
            return 0.0;
        }

        return Math.round(average * 100.0) / 100.0;
    }

    /**
     * Get published review count.
     */
    public long getRatingCount(Long productId) {

        return reviewRepository
                .countByProductIdAndStatus(
                        productId,
                        "PUBLISHED");
    }

    // ============================================================
    // ADMIN
    // ============================================================

    /**
     * Get ALL reviews for admin.
     *
     * This includes:
     * PENDING
     * PUBLISHED
     * FLAGGED
     * REJECTED
     */
    public List<Review> getAllReviews() {

        return reviewRepository
                .findAll(org.springframework.data.domain.Sort.by(
                        org.springframework.data.domain.Sort.Direction.DESC,
                        "createdAt"));
    }

    /**
     * Get reviews by status.
     *
     * Example:
     * PENDING
     * PUBLISHED
     * FLAGGED
     * REJECTED
     */
    public List<Review> getReviewsByStatus(String status) {

        if (status == null ||
                status.trim().isEmpty()) {

            return getAllReviews();
        }

        return reviewRepository
                .findByStatusOrderByCreatedAtDesc(
                        status.toUpperCase());
    }

    /**
     * Get reviews that have merchant replies.
     *
     * Used by:
     * GET /api/reviews/admin?status=REPLIED
     */
    public List<Review> getRepliedReviews() {

        return reviewRepository
                .findByMerchantReplyIsNotNullOrderByCreatedAtDesc();
    }

    /**
     * Approve / publish a review.
     */
    public Review approveReview(Long reviewId) {

        Review review = getReview(reviewId);

        review.setStatus("PUBLISHED");
        review.setUpdatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    /**
     * Flag a review.
     */
    public Review flagReview(Long reviewId) {

        Review review = getReview(reviewId);

        review.setStatus("FLAGGED");
        review.setUpdatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    /**
     * Reject a review.
     */
    public Review rejectReview(Long reviewId) {

        Review review = getReview(reviewId);

        review.setStatus("REJECTED");
        review.setUpdatedAt(LocalDateTime.now());

        return reviewRepository.save(review);
    }

    /**
     * Add / update merchant reply.
     */
    public Review replyToReview(
            Long reviewId,
            String reply) {

        if (reply == null ||
                reply.trim().isEmpty()) {

            throw new RuntimeException(
                    "Reply cannot be empty");
        }

        Review review = getReview(reviewId);

        review.setMerchantReply(reply.trim());
        review.setRepliedAt(LocalDateTime.now());
        review.setUpdatedAt(LocalDateTime.now());

        /*
         * Replying does not change the review status.
         */
        return reviewRepository.save(review);
    }

    /**
     * Delete review by admin.
     */
    public void adminDeleteReview(Long reviewId) {

        Review review = getReview(reviewId);

        reviewRepository.delete(review);
    }

    // ============================================================
    // HELPERS
    // ============================================================

    /**
     * Find review or throw exception.
     */
    private Review getReview(Long reviewId) {

        return reviewRepository.findById(reviewId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Review not found"));
    }

    /**
     * Validate rating between 1 and 5.
     */
    private void validateRating(Integer rating) {

        if (rating == null) {

            throw new RuntimeException(
                    "Rating is required");
        }

        if (rating < 1 || rating > 5) {

            throw new RuntimeException(
                    "Rating must be between 1 and 5");
        }
    }

    /**
     * Clean the photo list:
     * trims, removes blanks and duplicates, only allows http(s) URLs,
     * limits to 5 photos.
     */
    private List<String> normalizeImages(List<String> images) {

        if (images == null || images.isEmpty()) {
            return new ArrayList<>();
        }

        LinkedHashSet<String> unique = new LinkedHashSet<>();

        for (String raw : images) {

            if (raw == null) {
                continue;
            }

            String url = raw.trim();

            if (url.isEmpty()) {
                continue;
            }

            String lower = url.toLowerCase();

            if (!lower.startsWith("https://")
                    && !lower.startsWith("http://")) {

                throw new RuntimeException(
                        "Invalid review image URL");
            }

            if (url.length() > MAX_IMAGE_URL_LENGTH) {

                throw new RuntimeException(
                        "Review image URL is too long");
            }

            unique.add(url);
        }

        if (unique.size() > MAX_REVIEW_IMAGES) {

            throw new RuntimeException(
                    "You can add up to " + MAX_REVIEW_IMAGES + " photos");
        }

        return new ArrayList<>(unique);
    }
}