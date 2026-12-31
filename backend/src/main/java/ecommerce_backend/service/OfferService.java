package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import ecommerce_backend.dto.OfferRequest;
import ecommerce_backend.dto.OfferResponse;
import ecommerce_backend.entity.DiscountType;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.repository.OfferRepository;
import ecommerce_backend.repository.ProductRepository;

@Service
public class OfferService {

    private static final Logger log =
            LoggerFactory.getLogger(OfferService.class);

    private static final String NOTIFICATION_TYPE_OFFER = "OFFER";

    private static final DateTimeFormatter NOTIFICATION_DATE =
            DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);

    private final OfferRepository offerRepository;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;

    public OfferService(
            OfferRepository offerRepository,
            ProductRepository productRepository,
            NotificationService notificationService
    ) {
        this.offerRepository = offerRepository;
        this.productRepository = productRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CREATE
    // =========================================================

    public OfferResponse createOffer(OfferRequest request) {

        validateOffer(request);

        if (request.getCouponCode() != null &&
                !request.getCouponCode().trim().isEmpty()) {

            offerRepository.findByCouponCodeIgnoreCase(
                    request.getCouponCode().trim()
            ).ifPresent(existing -> {
                throw new RuntimeException("Coupon code already exists");
            });
        }

        Offer offer = new Offer();

        applyRequestToOffer(offer, request);

        offer.setUsageCount(0);

        if (request.getPaused() != null) {
            offer.setPaused(request.getPaused());
        }

        Offer saved = offerRepository.save(offer);

        // Customer inbox: new coupon / offer is available
        notifyCustomersAboutNewOffer(saved);

        return mapToResponse(saved);
    }

    // =========================================================
    // GET ALL
    // =========================================================

    public List<OfferResponse> getAllOffers() {

        return offerRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    public OfferResponse getOfferById(Long id) {

        Offer offer = offerRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Offer not found with id: " + id)
                );

        return mapToResponse(offer);
    }

    // =========================================================
    // ACTIVE OFFERS
    // =========================================================

    public List<OfferResponse> getActiveOffers() {

        LocalDateTime now = LocalDateTime.now();

        return offerRepository.findActiveOffers(now)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // PRODUCT OFFERS
    // =========================================================

    public List<OfferResponse> getOffersByProduct(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found")
                );

        return offerRepository.findByProduct(product)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // STATUS FILTER
    // =========================================================

    public List<OfferResponse> getOffersByStatus(String status) {

        return offerRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .filter(response ->
                        response.getStatus().equalsIgnoreCase(status)
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // SEARCH
    // =========================================================

    public List<OfferResponse> searchOffers(String keyword) {

        return offerRepository
                .findByTitleContainingIgnoreCaseOrCouponCodeContainingIgnoreCase(
                        keyword,
                        keyword
                )
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // UPDATE
    // =========================================================

    public OfferResponse updateOffer(Long id, OfferRequest request) {

        validateOffer(request);

        Offer offer = offerRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Offer not found with id: " + id)
                );

        if (request.getCouponCode() != null &&
                !request.getCouponCode().trim().isEmpty()) {

            offerRepository.findByCouponCodeIgnoreCase(
                    request.getCouponCode().trim()
            ).ifPresent(existing -> {

                if (!existing.getId().equals(id)) {
                    throw new RuntimeException("Coupon code already exists");
                }
            });
        }

        applyRequestToOffer(offer, request);

        if (request.getPaused() != null) {
            offer.setPaused(request.getPaused());
        }

        Offer updated = offerRepository.save(offer);

        return mapToResponse(updated);
    }

    // =========================================================
    // DELETE
    // =========================================================

    public void deleteOffer(Long id) {

        if (!offerRepository.existsById(id)) {
            throw new RuntimeException("Offer not found with id: " + id);
        }

        offerRepository.deleteById(id);
    }

    // =========================================================
    // PAUSE / RESUME
    // =========================================================

    public OfferResponse updatePauseStatus(Long id, boolean paused) {

        Offer offer = offerRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Offer not found with id: " + id)
                );

        offer.setPaused(paused);

        Offer saved = offerRepository.save(offer);

        return mapToResponse(saved);
    }

    // =========================================================
    // APPLY COUPON
    // =========================================================

    public OfferResponse applyCouponCode(
            String couponCode,
            Double cartTotal
    ) {

        if (couponCode == null || couponCode.trim().isEmpty()) {
            throw new RuntimeException("Coupon code is required");
        }

        if (cartTotal == null || cartTotal < 0) {
            throw new RuntimeException("Invalid cart total");
        }

        Offer offer = offerRepository
                .findByCouponCodeIgnoreCase(couponCode.trim())
                .orElseThrow(() ->
                        new RuntimeException("Invalid coupon code")
                );

        LocalDateTime now = LocalDateTime.now();

        if (offer.isPaused()) {
            throw new RuntimeException("Coupon is paused");
        }

        if (now.isBefore(offer.getStartDate())) {
            throw new RuntimeException("Coupon is not active yet");
        }

        if (now.isAfter(offer.getEndDate())) {
            throw new RuntimeException("Coupon has expired");
        }

        if (offer.getUsageLimit() != null &&
                offer.getUsageCount() >= offer.getUsageLimit()) {

            throw new RuntimeException("Coupon usage limit reached");
        }

        if (offer.getMinOrderValue() != null &&
                cartTotal < offer.getMinOrderValue()) {

            throw new RuntimeException(
                    "Minimum order value is ₹" + offer.getMinOrderValue()
            );
        }

        /*
         * NOTE:
         * Usage count is increased here because this method is currently
         * your coupon application endpoint.
         *
         * Ideally, in final checkout flow this should increase only after
         * successful order creation.
         */
        offer.setUsageCount(offer.getUsageCount() + 1);

        Offer saved = offerRepository.save(offer);

        return mapToResponse(saved);
    }

    // =========================================================
    // CUSTOMER NOTIFICATION FOR NEW OFFER / COUPON
    // =========================================================

    private void notifyCustomersAboutNewOffer(Offer offer) {

        try {

            // Paused or already expired offers are not announced
            if (offer.isPaused()) {
                return;
            }

            LocalDateTime now = LocalDateTime.now();

            if (offer.getEndDate() != null &&
                    now.isAfter(offer.getEndDate())) {
                return;
            }

            // Only offers for every customer go to the whole inbox list.
            // Other audiences are not announced to everyone.
            String audience = offer.getAudience();

            if (audience != null &&
                    !"ALL_CUSTOMERS".equals(audience)) {

                log.info(
                        "Offer notification skipped | offerId={} | audience={}",
                        offer.getId(),
                        audience
                );

                return;
            }

            boolean hasCoupon =
                    offer.getCouponCode() != null &&
                    !offer.getCouponCode().isBlank();

            String title = hasCoupon
                    ? "New Coupon Available"
                    : "New Offer Available";

            int count = notificationService.notifyAllCustomers(
                    title,
                    buildOfferMessage(offer, now, hasCoupon),
                    NOTIFICATION_TYPE_OFFER
            );

            log.info(
                    "Offer notification sent | offerId={} | customers={}",
                    offer.getId(),
                    count
            );

        } catch (RuntimeException e) {

            // Offer is already saved, a notification problem must not
            // make the admin think the coupon creation failed
            log.warn(
                    "Offer notification failed | offerId={} | reason={}",
                    offer.getId(),
                    e.getMessage()
            );
        }
    }

    private String buildOfferMessage(
            Offer offer,
            LocalDateTime now,
            boolean hasCoupon
    ) {

        StringBuilder message = new StringBuilder();

        String benefit = describeBenefit(offer);

        if (hasCoupon) {

            message.append("Use code ")
                    .append(offer.getCouponCode())
                    .append(" to get ")
                    .append(benefit);

        } else if (offer.getProduct() != null &&
                offer.getProduct().getName() != null) {

            message.append(offer.getProduct().getName())
                    .append(": ")
                    .append(benefit);

        } else {

            message.append("Enjoy ").append(benefit);
        }

        if (offer.getMinOrderValue() != null &&
                offer.getMinOrderValue() > 0) {

            message.append(" on orders above ₹")
                    .append(formatNumber(offer.getMinOrderValue()));
        }

        message.append(".");

        if (offer.getStartDate() != null &&
                offer.getStartDate().isAfter(now)) {

            message.append(" Starts on ")
                    .append(offer.getStartDate()
                            .format(NOTIFICATION_DATE))
                    .append(".");

        } else if (offer.getEndDate() != null) {

            message.append(" Valid till ")
                    .append(offer.getEndDate()
                            .format(NOTIFICATION_DATE))
                    .append(".");
        }

        return message.toString();
    }

    private String describeBenefit(Offer offer) {

        if (offer.getDiscountType() == DiscountType.PERCENTAGE) {
            return formatNumber(offer.getDiscountValue()) + "% off";
        }

        if (offer.getDiscountType() == DiscountType.FIXED) {
            return "₹" + formatNumber(offer.getDiscountValue()) + " off";
        }

        if (offer.getDiscountType() == DiscountType.SHIPPING) {
            return "free shipping";
        }

        return "a special discount";
    }

    private String formatNumber(Double value) {

        if (value == null) {
            return "0";
        }

        if (value == Math.floor(value)) {
            return String.valueOf(value.longValue());
        }

        return String.valueOf(value);
    }

    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateOffer(OfferRequest request) {

        if (request == null) {
            throw new RuntimeException("Offer request cannot be null");
        }

        if (request.getTitle() == null ||
                request.getTitle().trim().isEmpty()) {

            throw new RuntimeException("Coupon name is required");
        }

        if (request.getDiscountType() == null) {
            throw new RuntimeException("Discount type is required");
        }

        if (request.getDiscountValue() == null) {
            throw new RuntimeException("Discount value is required");
        }

        /*
         * SHIPPING can have zero discount value.
         * Example: FREESHIP.
         */
        if (request.getDiscountType() != DiscountType.SHIPPING &&
                request.getDiscountValue() <= 0) {

            throw new RuntimeException(
                    "Discount value must be greater than 0"
            );
        }

        if (request.getDiscountValue() < 0) {
            throw new RuntimeException(
                    "Discount value cannot be negative"
            );
        }

        if (request.getStartDate() == null ||
                request.getEndDate() == null) {

            throw new RuntimeException(
                    "Start date and end date are required"
            );
        }

        if (!request.getEndDate().isAfter(request.getStartDate())) {
            throw new RuntimeException(
                    "End date must be after start date"
            );
        }

        if (request.getMinOrderValue() != null &&
                request.getMinOrderValue() < 0) {

            throw new RuntimeException(
                    "Minimum order value cannot be negative"
            );
        }

        if (request.getUsageLimit() != null &&
                request.getUsageLimit() < 0) {

            throw new RuntimeException(
                    "Usage limit cannot be negative"
            );
        }

        if (request.getDiscountType() == DiscountType.PERCENTAGE &&
                request.getDiscountValue() > 100) {

            throw new RuntimeException(
                    "Percentage discount cannot exceed 100"
            );
        }

        validateAudience(request.getAudience());
    }

    private void validateAudience(String audience) {

        if (audience == null || audience.trim().isEmpty()) {
            return;
        }

        String normalized = audience
                .trim()
                .toUpperCase(Locale.ROOT)
                .replace(" ", "_");

        if (!normalized.equals("ALL_CUSTOMERS") &&
                !normalized.equals("NEW_CUSTOMERS") &&
                !normalized.equals("REPEAT_CUSTOMERS") &&
                !normalized.equals("VIP_CUSTOMERS")) {

            throw new RuntimeException(
                    "Invalid audience"
            );
        }
    }

    // =========================================================
    // APPLY REQUEST
    // =========================================================

    private void applyRequestToOffer(
            Offer offer,
            OfferRequest request
    ) {

        offer.setTitle(request.getTitle().trim());

        offer.setDescription(request.getDescription());

        offer.setDiscountType(request.getDiscountType());

        offer.setDiscountValue(request.getDiscountValue());

        offer.setStartDate(request.getStartDate());

        offer.setEndDate(request.getEndDate());

        /*
         * Product is optional.
         */
        if (request.getProductId() != null) {

            Product product = productRepository.findById(
                    request.getProductId()
            ).orElseThrow(() ->
                    new RuntimeException("Product not found")
            );

            offer.setProduct(product);

        } else {

            offer.setProduct(null);
        }

        if (request.getCouponCode() != null &&
                !request.getCouponCode().trim().isEmpty()) {

            offer.setCouponCode(
                    request.getCouponCode()
                            .trim()
                            .toUpperCase(Locale.ROOT)
            );

        } else {

            offer.setCouponCode(null);
        }

        offer.setMinOrderValue(
                request.getMinOrderValue() != null
                        ? request.getMinOrderValue()
                        : 0.0
        );

        offer.setUsageLimit(request.getUsageLimit());

        if (request.getAudience() != null &&
                !request.getAudience().trim().isEmpty()) {

            offer.setAudience(
                    request.getAudience()
                            .trim()
                            .toUpperCase(Locale.ROOT)
                            .replace(" ", "_")
            );

        } else {

            offer.setAudience("ALL_CUSTOMERS");
        }
    }

    // =========================================================
    // STATUS
    // =========================================================

    private String computeStatus(Offer offer) {

        if (offer.isPaused()) {
            return "PAUSED";
        }

        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(offer.getStartDate())) {
            return "SCHEDULED";
        }

        if (now.isAfter(offer.getEndDate())) {
            return "EXPIRED";
        }

        return "ACTIVE";
    }

    // =========================================================
    // RESPONSE MAPPING
    // =========================================================

    private OfferResponse mapToResponse(Offer offer) {

        OfferResponse response = new OfferResponse();

        response.setId(offer.getId());

        response.setTitle(offer.getTitle());

        response.setDescription(offer.getDescription());

        response.setDiscountType(offer.getDiscountType());

        response.setDiscountValue(offer.getDiscountValue());

        response.setStartDate(offer.getStartDate());

        response.setEndDate(offer.getEndDate());

        response.setCouponCode(offer.getCouponCode());

        response.setMinOrderValue(offer.getMinOrderValue());

        response.setUsageLimit(offer.getUsageLimit());

        response.setUsageCount(offer.getUsageCount());

        response.setAudience(offer.getAudience());

        response.setStatus(computeStatus(offer));

        /*
         * Product can now be null for generic coupons.
         */
        if (offer.getProduct() != null) {

            Product product = offer.getProduct();

            response.setProductId(product.getId());

            response.setProductName(product.getName());

            response.setProductPrice(product.getPrice());

            calculateProductDiscount(response, product);
        } else {

            response.setProductId(null);

            response.setProductName(null);

            response.setProductPrice(null);

            response.setDiscountAmount(null);

            response.setDiscountedPrice(null);
        }

        return response;
    }

    // =========================================================
    // DISCOUNT CALCULATION
    // =========================================================

    private void calculateProductDiscount(
            OfferResponse response,
            Product product
    ) {

        if (product.getPrice() == null) {
            return;
        }

        Double price = product.getPrice();

        Double discountAmount = 0.0;

        if (response.getDiscountType() == DiscountType.PERCENTAGE) {

            discountAmount =
                    price *
                    response.getDiscountValue() /
                    100.0;

        } else if (response.getDiscountType() == DiscountType.FIXED) {

            discountAmount = response.getDiscountValue();

            if (discountAmount > price) {
                discountAmount = price;
            }

        } else if (response.getDiscountType() == DiscountType.SHIPPING) {

            /*
             * Shipping discount is not deducted from product price.
             */
            discountAmount = 0.0;
        }

        response.setDiscountAmount(discountAmount);

        response.setDiscountedPrice(
                Math.max(0.0, price - discountAmount)
        );
    }

    // =========================================================
    // UPSERT VALUE DEAL (FOR HOME BANNER / PROMOTION)
    // =========================================================

    public OfferResponse updateOrCreateValueDeal(OfferRequest request) {

        LocalDateTime now = LocalDateTime.now();

        // Find existing value deal offer (cart-level offer with matching code or first active cart offer)
        Offer offer = null;
        if (request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty()) {
            offer = offerRepository.findByCouponCodeIgnoreCase(request.getCouponCode().trim()).orElse(null);
        }

        if (offer == null) {
            offer = offerRepository.findActiveOffers(now)
                    .stream()
                    .filter(o -> o.getProduct() == null)
                    .findFirst()
                    .orElse(null);
        }

        if (offer == null) {
            offer = new Offer();
            offer.setUsageCount(0);
        }

        if (request.getTitle() != null && !request.getTitle().trim().isEmpty()) {
            offer.setTitle(request.getTitle().trim());
        } else if (offer.getTitle() == null) {
            offer.setTitle("Flat ₹100 Off");
        }

        if (request.getDescription() != null) {
            offer.setDescription(request.getDescription().trim());
        } else if (offer.getDescription() == null) {
            offer.setDescription("Flat discount on qualifying orders");
        }

        if (request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty()) {
            offer.setCouponCode(request.getCouponCode().trim().toUpperCase(Locale.ROOT));
        } else if (offer.getCouponCode() == null) {
            offer.setCouponCode("FLAT100");
        }

        if (request.getDiscountType() != null) {
            offer.setDiscountType(request.getDiscountType());
        } else if (offer.getDiscountType() == null) {
            offer.setDiscountType(DiscountType.FIXED);
        }

        if (request.getDiscountValue() != null) {
            offer.setDiscountValue(request.getDiscountValue());
        } else if (offer.getDiscountValue() == null) {
            offer.setDiscountValue(100.0);
        }

        if (request.getMinOrderValue() != null) {
            offer.setMinOrderValue(request.getMinOrderValue());
        } else if (offer.getMinOrderValue() == null) {
            offer.setMinOrderValue(1299.0);
        }

        if (request.getStartDate() != null) {
            offer.setStartDate(request.getStartDate());
        } else if (offer.getStartDate() == null || offer.getStartDate().isAfter(now)) {
            offer.setStartDate(now.minusHours(1));
        }

        if (request.getEndDate() != null) {
            offer.setEndDate(request.getEndDate());
        } else if (offer.getEndDate() == null || !offer.getEndDate().isAfter(now)) {
            offer.setEndDate(now.plusDays(80).plusHours(6).plusMinutes(12));
        }

        if (request.getAudience() != null && !request.getAudience().trim().isEmpty()) {
            offer.setAudience(request.getAudience().trim().toUpperCase(Locale.ROOT).replace(" ", "_"));
        } else if (offer.getAudience() == null) {
            offer.setAudience("ALL_CUSTOMERS");
        }

        if (request.getPaused() != null) {
            offer.setPaused(request.getPaused());
        } else {
            offer.setPaused(false);
        }

        offer.setProduct(null);

        Offer saved = offerRepository.save(offer);
        return mapToResponse(saved);
    }
}