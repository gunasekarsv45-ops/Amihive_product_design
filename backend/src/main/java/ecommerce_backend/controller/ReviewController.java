package ecommerce_backend.controller;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ReviewReplyRequest;
import ecommerce_backend.dto.ReviewRequest;
import ecommerce_backend.dto.ReviewResponse;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.Review;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ReviewRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.ImageStorageService;
import ecommerce_backend.service.ReviewService;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
})
public class ReviewController {

    private final ReviewService reviewService;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final AdminAuthorizationService adminAuthorizationService;
    private final ImageStorageService imageStorageService;

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("dd MMM yyyy");

    private static final DateTimeFormatter TIME_FORMATTER =
            DateTimeFormatter.ofPattern("hh:mm a");

    public ReviewController(
            ReviewService reviewService,
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            AdminAuthorizationService adminAuthorizationService,
            ImageStorageService imageStorageService) {

        this.reviewService = reviewService;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.adminAuthorizationService = adminAuthorizationService;
        this.imageStorageService = imageStorageService;
    }

    // ============================================================
    // CUSTOMER APIs
    // ============================================================

    /**
     * Upload one review photo (multipart).
     *
     * POST /api/reviews/upload-image
     * form-data: file (image)
     *
     * Returns { "url": "https://res.cloudinary.com/..." }
     */
    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadReviewImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>(
                            false,
                            "Authentication required",
                            null,
                            "UNAUTHORIZED"
                    ));
        }

        String url = imageStorageService.uploadImage(file, "reviews");

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Image uploaded successfully",
                        Map.of("url", url),
                        null
                )
        );
    }

    /**
     * Upload one review photo (base64 / data URI).
     *
     * POST /api/reviews/upload-image-base64
     * JSON body: { "image": "data:image/png;base64,...." }
     *
     * Returns { "url": "https://res.cloudinary.com/..." }
     */
    @PostMapping(value = "/upload-image-base64", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadReviewImageBase64(
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>(
                            false,
                            "Authentication required",
                            null,
                            "UNAUTHORIZED"
                    ));
        }

        String url = imageStorageService.uploadBase64(
                body.get("image"),
                "reviews");

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Image uploaded successfully",
                        Map.of("url", url),
                        null
                )
        );
    }

    /**
     * Add review for a product
     */
    @PostMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<ReviewResponse>> addReview(
            @PathVariable Long productId,
            @RequestBody ReviewRequest request,
            Authentication authentication) {

        try {
            Long userId = getUserId(authentication);

            Review review = reviewService.addReview(
                    userId,
                    productId,
                    request.getRating(),
                    request.getTitle(),
                    request.getComment(),
                    collectImages(request)
            );

            ReviewResponse response = mapToResponse(review);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(
                            true,
                            "Review submitted successfully",
                            response,
                            null
                    ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Get published reviews for a product
     */
    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getProductReviews(
            @PathVariable Long productId) {

        try {
            List<ReviewResponse> reviews = reviewService
                    .getProductReviews(productId)
                    .stream()
                    .map(this::mapToResponse)
                    .peek(r -> r.setEmail(null))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Reviews retrieved successfully",
                            reviews,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Get average published rating
     */
    @GetMapping("/products/{productId}/average")
    public ResponseEntity<ApiResponse<Double>> getAverageRating(
            @PathVariable Long productId) {

        try {
            Double average = reviewService.getAverageRating(productId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Average rating retrieved successfully",
                            average,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Get published review count
     */
    @GetMapping("/products/{productId}/count")
    public ResponseEntity<ApiResponse<Long>> getReviewCount(
            @PathVariable Long productId) {

        try {
            long count = reviewService.getRatingCount(productId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review count retrieved successfully",
                            count,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Get logged-in user's review for a product
     */
    @GetMapping("/products/{productId}/my-review")
    public ResponseEntity<ApiResponse<ReviewResponse>> getMyReview(
            @PathVariable Long productId,
            Authentication authentication) {

        try {
            Long userId = getUserId(authentication);

            Review review = reviewService.getUserReview(
                    userId,
                    productId
            );

            if (review == null) {
                return ResponseEntity.ok(
                        new ApiResponse<>(
                                true,
                                "No review found",
                                null,
                                null
                        )
                );
            }

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review retrieved successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Update user's review
     */
    @PutMapping("/{reviewId}")
    public ResponseEntity<ApiResponse<ReviewResponse>> updateReview(
            @PathVariable Long reviewId,
            @RequestBody ReviewRequest request,
            Authentication authentication) {

        try {
            Long userId = getUserId(authentication);

            Review review = reviewService.updateReview(
                    reviewId,
                    userId,
                    request.getRating(),
                    request.getTitle(),
                    request.getComment(),
                    collectImages(request)
            );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review updated successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Delete user's review
     */
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<ApiResponse<Object>> deleteReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        try {
            Long userId = getUserId(authentication);

            reviewService.deleteReview(reviewId, userId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review deleted successfully",
                            null,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    // ============================================================
    // ADMIN APIs
    // ============================================================

    /**
     * Get all reviews for admin
     *
     * GET /api/reviews/admin
     * GET /api/reviews/admin?status=PENDING | PUBLISHED | FLAGGED | REJECTED | REPLIED
     */
    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getAdminReviews(
            @RequestParam(required = false) String status,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            List<Review> reviews;

            if (status == null || status.trim().isEmpty()) {

                reviews = reviewService.getAllReviews();

            } else if ("REPLIED".equalsIgnoreCase(status)) {

                reviews = reviewService.getRepliedReviews();

            } else {

                reviews = reviewService.getReviewsByStatus(
                        status.toUpperCase()
                );
            }

            List<ReviewResponse> response = reviews.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Admin reviews retrieved successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Approve / publish review
     */
    @PutMapping("/admin/{reviewId}/approve")
    public ResponseEntity<ApiResponse<ReviewResponse>> approveReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            Review review = reviewService.approveReview(reviewId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review published successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Flag review
     */
    @PutMapping("/admin/{reviewId}/flag")
    public ResponseEntity<ApiResponse<ReviewResponse>> flagReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            Review review = reviewService.flagReview(reviewId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review flagged successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Reject review
     */
    @PutMapping("/admin/{reviewId}/reject")
    public ResponseEntity<ApiResponse<ReviewResponse>> rejectReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            Review review = reviewService.rejectReview(reviewId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review rejected successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Reply to review
     */
    @PutMapping("/admin/{reviewId}/reply")
    public ResponseEntity<ApiResponse<ReviewResponse>> replyToReview(
            @PathVariable Long reviewId,
            @RequestBody ReviewReplyRequest request,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            Review review = reviewService.replyToReview(
                    reviewId,
                    request.getReply()
            );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Reply added successfully",
                            mapToResponse(review),
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    /**
     * Delete review from admin
     */
    @DeleteMapping("/admin/{reviewId}")
    public ResponseEntity<ApiResponse<Object>> adminDeleteReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        try {
            reviewService.adminDeleteReview(reviewId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Review deleted successfully",
                            null,
                            null
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null,
                            e.getMessage()
                    ));
        }
    }

    // ============================================================
    // HELPER METHODS
    // ============================================================

    /**
     * Get logged-in user's ID from JWT authentication.
     * JWT subject is expected to contain user's email.
     */
    private Long getUserId(Authentication authentication) {

        if (authentication == null ||
                authentication.getName() == null ||
                authentication.getName().trim().isEmpty()) {

            throw new RuntimeException("User authentication required");
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        return user.getId();
    }

    /**
     * Check whether current user is admin.
     */
    private boolean isAdmin(Authentication authentication) {

        return authentication != null
                && authentication.isAuthenticated()
                && adminAuthorizationService.isAdmin(authentication);
    }

    /**
     * Read photo URLs from the request.
     *
     * images sent (even empty []) -> use that list
     * only imageUrl sent          -> single photo list
     * nothing sent                -> null (service keeps existing photos on update)
     */
    private List<String> collectImages(ReviewRequest request) {

        if (request.getImages() != null) {
            return request.getImages();
        }

        String single = request.getImageUrl();

        if (single != null && !single.trim().isEmpty()) {
            List<String> list = new ArrayList<>();
            list.add(single);
            return list;
        }

        return null;
    }

    /**
     * Convert Review entity into frontend-friendly response.
     */
    private ReviewResponse mapToResponse(Review review) {

        ReviewResponse response = new ReviewResponse();

        response.setId(review.getId());

        // Product
        Product product = review.getProduct();

        if (product != null) {
            response.setProductId(product.getId());
            response.setProduct(product.getName());
            response.setProductImage(product.getImageUrl());
            response.setSku(product.getSku());
        }

        // User
        User user = review.getUser();

        if (user != null) {
            response.setUserId(user.getId());
            response.setUserName(user.getName());
            response.setReviewer(user.getName());
            response.setEmail(user.getEmail());
        }

        // City shown as "Verified Purchase (City)"
        response.setCity(review.getReviewerCity());

        // Review details
        response.setRating(review.getRating());
        response.setTitle(review.getTitle());
        response.setComment(review.getComment());
        response.setText(review.getComment());
        response.setStatus(review.getStatus());

        // Review photos
        List<String> photos = review.getImages() == null
                ? new ArrayList<>()
                : new ArrayList<>(review.getImages());

        response.setImages(photos);
        response.setImageUrl(photos.isEmpty() ? null : photos.get(0));

        // Dates
        LocalDateTime createdAt = review.getCreatedAt();

        response.setCreatedAt(createdAt);
        response.setUpdatedAt(review.getUpdatedAt());

        if (createdAt != null) {
            response.setSubmittedDate(createdAt.format(DATE_FORMATTER));
            response.setSubmittedTime(createdAt.format(TIME_FORMATTER));
        }

        // Merchant reply
        response.setMerchantReply(review.getMerchantReply());
        response.setRepliedAt(review.getRepliedAt());

        if (review.getMerchantReply() != null &&
                !review.getMerchantReply().trim().isEmpty()) {
            response.setResponse("Replied");
        } else {
            response.setResponse("-");
        }

        // Sentiment
        response.setSentiment(calculateSentiment(review.getRating()));

        return response;
    }

    /**
     * Calculate frontend sentiment from rating.
     */
    private String calculateSentiment(Integer rating) {

        if (rating == null) {
            return "Neutral";
        }

        if (rating >= 4) {
            return "Positive";
        }

        if (rating == 3) {
            return "Neutral";
        }

        return "Negative";
    }
}