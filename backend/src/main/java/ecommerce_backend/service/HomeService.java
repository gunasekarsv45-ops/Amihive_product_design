package ecommerce_backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.HomeDtos.BrandCard;
import ecommerce_backend.dto.HomeDtos.BudgetTier;
import ecommerce_backend.dto.HomeDtos.CategoryCard;
import ecommerce_backend.dto.HomeDtos.ContentItem;
import ecommerce_backend.dto.HomeDtos.HomeBanner;
import ecommerce_backend.dto.HomeDtos.ProductCard;
import ecommerce_backend.dto.HomeDtos.ReviewCard;
import ecommerce_backend.dto.HomeDtos.ReviewSummary;
import ecommerce_backend.dto.HomeDtos.StoreInfo;
import ecommerce_backend.dto.HomeDtos.SubcategoryCard;
import ecommerce_backend.dto.HomeDtos.ValueDeal;
import ecommerce_backend.dto.StoreSettingsResponse;
import ecommerce_backend.entity.Banner;
import ecommerce_backend.entity.Brand;
import ecommerce_backend.entity.BudgetTierConfig;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductVariant;
import ecommerce_backend.entity.Review;
import ecommerce_backend.entity.Subcategory;
import ecommerce_backend.repository.BannerRepository;
import ecommerce_backend.repository.BrandRepository;
import ecommerce_backend.repository.BudgetTierConfigRepository;
import ecommerce_backend.repository.CategoryRepository;
import ecommerce_backend.repository.HomeContentRepository;
import ecommerce_backend.repository.OfferRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ProductVariantRepository;
import ecommerce_backend.repository.SubcategoryRepository;

@Service
public class HomeService {

    private final BannerRepository bannerRepository;
    private final CategoryRepository categoryRepository;
    private final SubcategoryRepository subcategoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PricingService pricingService;
    private final ReviewService reviewService;
    private final StoreSettingsService storeSettingsService;
    private final OfferRepository offerRepository;
    private final HomeContentRepository homeContentRepository;
    private final BudgetTierConfigRepository budgetTierConfigRepository;
    private final BrandRepository brandRepository;

    public HomeService(
            BannerRepository bannerRepository,
            CategoryRepository categoryRepository,
            SubcategoryRepository subcategoryRepository,
            ProductRepository productRepository,
            ProductVariantRepository productVariantRepository,
            PricingService pricingService,
            ReviewService reviewService,
            StoreSettingsService storeSettingsService,
            OfferRepository offerRepository,
            HomeContentRepository homeContentRepository,
            BudgetTierConfigRepository budgetTierConfigRepository,
            BrandRepository brandRepository) {

        this.bannerRepository = bannerRepository;
        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.productRepository = productRepository;
        this.productVariantRepository = productVariantRepository;
        this.pricingService = pricingService;
        this.reviewService = reviewService;
        this.storeSettingsService = storeSettingsService;
        this.offerRepository = offerRepository;
        this.homeContentRepository = homeContentRepository;
        this.budgetTierConfigRepository = budgetTierConfigRepository;
        this.brandRepository = brandRepository;
    }

    // =========================================================
    // BANNERS (ordered, with optional countdown)
    // =========================================================

    public List<HomeBanner> getHomeBanners(String placement, String device) {

        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        String place = (placement == null || placement.isBlank())
                ? "Home Carosal"
                : placement.trim();

        final boolean isHeroOrCarousel = "Home Hero".equalsIgnoreCase(place)
                || "Home Carosal".equalsIgnoreCase(place)
                || "Home Carousel".equalsIgnoreCase(place);

        return bannerRepository.findAll()
                .stream()
                .filter(b -> "ACTIVE".equalsIgnoreCase(b.getStatus()))
                .filter(b -> {
                    if (b.getPlacement() == null) return false;
                    if (isHeroOrCarousel) {
                        return "Home Hero".equalsIgnoreCase(b.getPlacement())
                                || "Home Carosal".equalsIgnoreCase(b.getPlacement())
                                || "Home Carousel".equalsIgnoreCase(b.getPlacement());
                    }
                    return b.getPlacement().equalsIgnoreCase(place);
                })
                .filter(b -> matchesDevice(b.getDevice(), device))
                .filter(b -> b.getStartDate() == null
                        || !b.getStartDate().isAfter(today))
                .filter(b -> b.getEndDate() == null
                        || !b.getEndDate().isBefore(today))
                .sorted(Comparator
                        .comparing((Banner b) -> b.getSortOrder() == null ? 0 : b.getSortOrder())
                        .thenComparing(Banner::getId))
                .map(b -> {
                    boolean countdown = Boolean.TRUE.equals(b.getShowCountdown())
                            && b.getCountdownEndsAt() != null
                            && b.getCountdownEndsAt().isAfter(now);

                    return new HomeBanner(
                            b.getId(),
                            b.getTitle(),
                            b.getSubtitle(),
                            b.getCampaign(),
                            b.getImageUrl(),
                            b.getLinkUrl(),
                            b.getCtaText(),
                            b.getPlacement(),
                            b.getSortOrder(),
                            countdown,
                            countdown ? b.getCountdownEndsAt() : null,
                            now);
                })
                .toList();
    }

    private boolean matchesDevice(String bannerDevice, String requested) {

        if (requested == null || requested.isBlank()) {
            return true;
        }

        if (bannerDevice == null || bannerDevice.isBlank()
                || "All".equalsIgnoreCase(bannerDevice)) {
            return true;
        }

        return bannerDevice.equalsIgnoreCase(requested.trim());
    }

    // =========================================================
    // VALUE DEAL (featured cart-level offer + countdown)
    // Returns null when there is no active offer in the DB.
    // =========================================================

    public ValueDeal getValueDeal() {

        LocalDateTime now = LocalDateTime.now();

        return offerRepository.findActiveOffers(now)
                .stream()
                .filter(o -> o.getProduct() == null)
                .filter(o -> !o.isPaused())
                .filter(o -> o.getStartDate() != null && !o.getStartDate().isAfter(now))
                .filter(o -> o.getEndDate() != null && o.getEndDate().isAfter(now))
                .filter(o -> o.getUsageLimit() == null
                        || o.getUsageCount() == null
                        || o.getUsageCount() < o.getUsageLimit())
                .filter(o -> o.getAudience() == null
                        || "ALL_CUSTOMERS".equalsIgnoreCase(o.getAudience()))
                .sorted(Comparator.comparing(Offer::getEndDate))
                .findFirst()
                .map(o -> new ValueDeal(
                        o.getId(),
                        o.getTitle(),
                        o.getDescription(),
                        o.getCouponCode(),
                        o.getDiscountType() == null ? null : o.getDiscountType().name(),
                        o.getDiscountValue(),
                        o.getMinOrderValue(),
                        o.getEndDate(),
                        now))
                .orElse(null);
    }

    // =========================================================
    // EDITORIAL CONTENT BLOCKS
    // =========================================================

    public List<ContentItem> getContent(String section) {

        if (section == null || section.isBlank()) {
            return List.of();
        }

        return homeContentRepository
                .findBySectionAndActiveTrueOrderBySortOrderAsc(section.trim())
                .stream()
                .map(c -> new ContentItem(
                        c.getId(),
                        c.getSection(),
                        c.getSortOrder(),
                        c.getIcon(),
                        c.getTitle(),
                        c.getDescription(),
                        c.getImageUrl(),
                        c.getTag(),
                        c.getStatOneLabel(),
                        c.getStatOneValue(),
                        c.getStatTwoLabel(),
                        c.getStatTwoValue()))
                .toList();
    }

    // =========================================================
    // CATEGORIES
    // =========================================================

    public List<CategoryCard> getCategories() {

        Map<String, Long> counts = visibleProducts()
                .stream()
                .filter(p -> p.getCategory() != null)
                .collect(Collectors.groupingBy(
                        p -> p.getCategory().trim().toLowerCase(Locale.ROOT),
                        Collectors.counting()));

        return categoryRepository.findAll()
                .stream()
                .map(c -> new CategoryCard(
                        c.getId(),
                        c.getName(),
                        c.getDescription(),
                        c.getImageUrl(),
                        counts.getOrDefault(
                                c.getName() == null
                                        ? ""
                                        : c.getName().trim().toLowerCase(Locale.ROOT),
                                0L)))
                .toList();
    }

    // =========================================================
    // SUBCATEGORIES
    // =========================================================

    public List<SubcategoryCard> getSubcategories(Long categoryId) {

        Map<String, Long> counts = visibleProducts()
                .stream()
                .filter(p -> p.getCatalogPath() != null && !p.getCatalogPath().isBlank())
                .collect(Collectors.groupingBy(
                        p -> p.getCatalogPath().trim().toLowerCase(Locale.ROOT),
                        Collectors.counting()));

        return subcategoryRepository.findAll()
                .stream()
                .filter(s -> s.getCategory() != null)
                .filter(s -> categoryId == null
                        || categoryId.equals(s.getCategory().getId()))
                .sorted(Comparator
                        .comparing((Subcategory s) -> s.getCategory().getId())
                        .thenComparing(Subcategory::getId))
                .map(s -> new SubcategoryCard(
                        s.getId(),
                        s.getName(),
                        s.getDescription(),
                        s.getCategory().getId(),
                        s.getCategory().getName(),
                        counts.getOrDefault(pathKey(s), 0L)))
                .toList();
    }

    public List<ProductCard> getSubcategoryProducts(Long subcategoryId, int limit) {

        Subcategory sub = subcategoryRepository.findById(subcategoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Subcategory not found"));

        if (sub.getCategory() == null) {
            return List.of();
        }

        String key = pathKey(sub);
        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return visibleProducts()
                .stream()
                .filter(p -> p.getCatalogPath() != null
                        && p.getCatalogPath().trim().toLowerCase(Locale.ROOT).equals(key))
                .limit(limit)
                .map(p -> toCard(p, galleries, offers))
                .toList();
    }

    private String pathKey(Subcategory s) {

        return (s.getCategory().getName() + " / " + s.getName())
                .trim()
                .toLowerCase(Locale.ROOT);
    }

    // =========================================================
    // STORE INFO
    // =========================================================

    public StoreInfo getStoreInfo() {

        StoreSettingsResponse s = storeSettingsService.getSettings();

        return new StoreInfo(
                s.getStoreName(),
                s.getStoreDescription(),
                s.getSupportEmail(),
                s.getPhoneNumber(),
                s.getStoreLogoUrl(),
                s.getCurrency(),
                s.getCountry(),
                s.getShippingRate(),
                s.getFreeShippingThreshold(),
                s.getCodEnabled(),
                s.getEnableWishlist(),
                s.getEnableProductReviews(),
                s.getEnableGuestCheckout(),
                s.getMaintenanceMode());
    }

    // =========================================================
    // BRANDS (name + product count from products, logo from brands table)
    // =========================================================

    public List<BrandCard> getBrands() {

        Map<String, List<Product>> grouped = visibleProducts()
                .stream()
                .filter(p -> p.getBrand() != null && !p.getBrand().isBlank())
                .collect(Collectors.groupingBy(
                        p -> p.getBrand().trim().toLowerCase(Locale.ROOT)));

        Map<String, String> logos = logoByBrandName();

        return grouped.entrySet()
                .stream()
                .map(e -> new BrandCard(
                        e.getValue().get(0).getBrand().trim(),
                        (long) e.getValue().size(),
                        logos.get(e.getKey())))
                .sorted(Comparator
                        .comparing(BrandCard::productCount).reversed()
                        .thenComparing(BrandCard::name))
                .toList();
    }

    private Map<String, String> logoByBrandName() {

        Map<String, String> logos = new HashMap<>();

        try {
            for (Brand b : brandRepository.findAll()) {

                if (b.getName() == null
                        || b.getLogoUrl() == null
                        || b.getLogoUrl().isBlank()) {
                    continue;
                }

                logos.put(
                        b.getName().trim().toLowerCase(Locale.ROOT),
                        b.getLogoUrl().trim());
            }
        } catch (RuntimeException e) {
            return Map.of();
        }

        return logos;
    }

    // =========================================================
    // FLASH DEALS
    // =========================================================

    public List<ProductCard> getFlashDeals(int limit) {

        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return offers.values()
                .stream()
                .filter(o -> isVisible(o.getProduct()))
                .filter(o -> o.getProduct().getPrice() != null)
                .sorted(Comparator.comparing(
                        Offer::getEndDate,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .limit(limit)
                .map(o -> toCard(o.getProduct(), galleries, offers, o.getEndDate()))
                .toList();
    }

    // =========================================================
    // PRODUCT LISTS
    // =========================================================

    public List<ProductCard> getBestsellers(String category, int limit) {

        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return visibleProducts()
                .stream()
                .filter(p -> category == null || category.isBlank()
                        || (p.getCategory() != null
                                && p.getCategory().trim().equalsIgnoreCase(category.trim())))
                .map(p -> toCard(p, galleries, offers))
                .sorted(Comparator
                        .comparing(ProductCard::reviewCount).reversed()
                        .thenComparing(Comparator.comparing(ProductCard::rating).reversed()))
                .limit(limit)
                .toList();
    }

    public List<ProductCard> getNewArrivals(int limit) {

        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return visibleProducts()
                .stream()
                .sorted(Comparator.comparing(Product::getId).reversed())
                .limit(limit)
                .map(p -> toCard(p, galleries, offers))
                .toList();
    }

    public List<ProductCard> getRecommended(int limit) {

        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return visibleProducts()
                .stream()
                .map(p -> toCard(p, galleries, offers))
                .sorted(Comparator
                        .comparing(ProductCard::rating).reversed()
                        .thenComparing(Comparator.comparing(ProductCard::reviewCount).reversed()))
                .limit(limit)
                .toList();
    }

    public List<ProductCard> getProductsByIds(List<Long> ids) {

        if (ids == null || ids.isEmpty()) {
            return List.of();
        }

        Map<Long, List<String>> galleries = galleries();
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        Map<Long, Product> byId = productRepository.findAllById(ids)
                .stream()
                .filter(this::isVisible)
                .collect(Collectors.toMap(Product::getId, p -> p, (a, b) -> a));

        return ids.stream()
                .distinct()
                .map(byId::get)
                .filter(p -> p != null)
                .map(p -> toCard(p, galleries, offers))
                .toList();
    }

    // =========================================================
    // BUDGET TIERS (from budget_tiers table; image = priciest
    // product inside the tier)
    // =========================================================

    public List<BudgetTier> getBudgetTiers() {

        List<Product> products = visibleProducts()
                .stream()
                .filter(p -> p.getPrice() != null)
                .toList();

        List<BudgetTier> tiers = new ArrayList<>();

        for (BudgetTierConfig cfg : budgetTierConfigRepository.findByActiveTrueOrderBySortOrderAsc()) {

            final double min = cfg.getMinPrice() == null ? 0.0 : cfg.getMinPrice();
            final Double max = cfg.getMaxPrice();

            List<Product> inTier = products.stream()
                    .filter(p -> p.getPrice() >= min
                            && (max == null || p.getPrice() <= max))
                    .toList();

            if (inTier.isEmpty()) {
                continue;
            }

            String image = inTier.stream()
                    .max(Comparator.comparing(Product::getPrice))
                    .map(Product::getImageUrl)
                    .orElse(null);

            tiers.add(new BudgetTier(
                    cfg.getId().intValue(),
                    cfg.getLabel(),
                    min,
                    max,
                    (long) inTier.size(),
                    image));
        }

        return tiers;
    }

    // =========================================================
    // REVIEWS
    // =========================================================

    public List<ReviewCard> getFeaturedReviews(int limit) {

        return reviewService.getReviewsByStatus("PUBLISHED")
                .stream()
                .filter(r -> r.getRating() != null && r.getRating() >= 4)
                .sorted(Comparator.comparing(
                        Review::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .map(this::toReviewCard)
                .toList();
    }

    public ReviewSummary getReviewSummary() {

        List<Review> published = reviewService.getReviewsByStatus("PUBLISHED")
                .stream()
                .filter(r -> r.getRating() != null)
                .toList();

        double avg = published.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        return new ReviewSummary(
                Math.round(avg * 10.0) / 10.0,
                (long) published.size());
    }

    private ReviewCard toReviewCard(Review r) {

        String name = r.getUser() != null ? r.getUser().getName() : null;
        Product p = r.getProduct();

        return new ReviewCard(
                r.getId(),
                name,
                initials(name),
                r.getRating(),
                p != null ? p.getId() : null,
                p != null ? p.getName() : null,
                r.getComment(),
                r.getCreatedAt());
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private List<Product> visibleProducts() {

        return productRepository.findAll()
                .stream()
                .filter(this::isVisible)
                .toList();
    }

    private boolean isVisible(Product p) {

        return p != null
                && !Boolean.TRUE.equals(p.getArchived())
                && "Published".equalsIgnoreCase(p.getStatus());
    }

    private ProductCard toCard(
            Product p,
            Map<Long, List<String>> galleries,
            Map<Long, Offer> offers) {

        return toCard(p, galleries, offers, null);
    }

    private ProductCard toCard(
            Product p,
            Map<Long, List<String>> galleries,
            Map<Long, Offer> offers,
            LocalDateTime dealEndsAt) {

        PricingService.Price price = pricingService.priceFor(p, offers);

        return new ProductCard(
                p.getId(),
                p.getName(),
                p.getBrand(),
                p.getCategory(),
                p.getImageUrl(),
                imagesOf(p, galleries),
                price.price(),
                price.mrp(),
                price.discountPercent(),
                ratingOf(p.getId()),
                countOf(p.getId()),
                pricingService.available(p) > 0,
                dealEndsAt);
    }

    private Map<Long, List<String>> galleries() {

        Map<Long, LinkedHashSet<String>> grouped = new HashMap<>();

        try {
            for (ProductVariant v : productVariantRepository.findAll()) {

                if (v.getProduct() == null
                        || v.getImageUrl() == null
                        || v.getImageUrl().isBlank()) {
                    continue;
                }

                grouped.computeIfAbsent(
                        v.getProduct().getId(),
                        k -> new LinkedHashSet<>())
                        .add(v.getImageUrl());
            }
        } catch (RuntimeException e) {
            return Map.of();
        }

        Map<Long, List<String>> result = new HashMap<>();
        grouped.forEach((k, v) -> result.put(k, new ArrayList<>(v)));

        return result;
    }

    private List<String> imagesOf(Product p, Map<Long, List<String>> galleries) {

        LinkedHashSet<String> all = new LinkedHashSet<>();

        if (p.getImageUrl() != null && !p.getImageUrl().isBlank()) {
            all.add(p.getImageUrl());
        }

        all.addAll(galleries.getOrDefault(p.getId(), List.of()));

        return new ArrayList<>(all);
    }

    private Double ratingOf(Long productId) {

        try {
            Double avg = reviewService.getAverageRating(productId);
            return avg == null ? 0.0 : Math.round(avg * 10.0) / 10.0;
        } catch (RuntimeException e) {
            return 0.0;
        }
    }

    private Long countOf(Long productId) {

        try {
            return reviewService.getRatingCount(productId);
        } catch (RuntimeException e) {
            return 0L;
        }
    }

    private String initials(String name) {

        if (name == null || name.isBlank()) {
            return "?";
        }

        String[] parts = name.trim().split("\\s+");
        String first = parts[0].substring(0, 1);
        String second = parts.length > 1 ? parts[1].substring(0, 1) : "";

        return (first + second).toUpperCase(Locale.ROOT);
    }
}