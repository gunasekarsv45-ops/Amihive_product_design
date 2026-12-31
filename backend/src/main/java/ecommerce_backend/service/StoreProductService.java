package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ProductDetailResponse;
import ecommerce_backend.dto.ProductDetailResponse.VariantInfo;
import ecommerce_backend.dto.SearchDtos.ProductSummary;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductVariant;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ProductVariantRepository;

@Service
public class StoreProductService {

    private static final int DEFAULT_RELATED = 4;
    private static final int MAX_RELATED = 12;

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final PricingService pricingService;
    private final ReviewService reviewService;
    private final SearchService searchService;
    private final ProductContentService contentService;

    public StoreProductService(
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            PricingService pricingService,
            ReviewService reviewService,
            SearchService searchService,
            ProductContentService contentService) {

        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.pricingService = pricingService;
        this.reviewService = reviewService;
        this.searchService = searchService;
        this.contentService = contentService;
    }

    // =========================================================
    // PRODUCT DETAIL (public)
    // =========================================================

    public ProductDetailResponse getDetail(Long id) {

        Product p = findPublished(id);

        Map<Long, Offer> offers = pricingService.activeProductOffers();
        PricingService.Price price = pricingService.priceFor(p, offers);

        int available = pricingService.available(p);
        int lowLevel = p.getReorderLevel() == null ? 10 : p.getReorderLevel();

        List<VariantInfo> variants = toVariantInfos(id);

        // Image priority:
        // 1) images added by the admin on the product (all of them, in order)
        // 2) gallery_images from the DB content table
        // 3) product imageUrl + variant images
        Set<String> images = new LinkedHashSet<>();

        for (String img : p.getImages()) {
            if (hasText(img)) {
                images.add(img.trim());
            }
        }

        if (images.isEmpty()) {
            for (String g : contentService.galleryImages(id)) {
                if (hasText(g)) {
                    images.add(g.trim());
                }
            }
        }

        if (images.isEmpty()) {
            if (hasText(p.getImageUrl())) {
                images.add(p.getImageUrl().trim());
            }
            for (VariantInfo v : variants) {
                if (hasText(v.imageUrl())) {
                    images.add(v.imageUrl());
                }
            }
        }

        List<String> colors = variants.stream()
                .map(VariantInfo::color).distinct().toList();
        List<String> sizes = variants.stream()
                .map(VariantInfo::size).distinct().toList();

        return new ProductDetailResponse(
                p.getId(),
                p.getName(),
                p.getBrand(),
                p.getCategory(),
                p.getVariant(),
                p.getSku(),
                p.getDescription(),
                p.getCatalogPath(),
                new ArrayList<>(images),
                price.price(),
                price.mrp(),
                price.discountPercent(),
                available > 0,
                available > 0 && available <= lowLevel,
                available,
                reviewService.getAverageRating(id),
                reviewService.getRatingCount(id),
                colors,
                sizes,
                variants,
                contentService.build(p, colors, sizes, available)
        );
    }

    // =========================================================
    // VARIANTS (public)
    // =========================================================

    public List<VariantInfo> getVariants(Long id) {
        findPublished(id);
        return toVariantInfos(id);
    }

    // =========================================================
    // RELATED PRODUCTS (same category -> same brand -> latest)
    // =========================================================

    public List<ProductSummary> getRelated(Long id, Integer limit) {

        Product base = findPublished(id);

        int lim = (limit == null || limit < 1)
                ? DEFAULT_RELATED : Math.min(limit, MAX_RELATED);

        List<Product> result = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        seen.add(id);

        fill(result, seen, lim, sameField("category", base.getCategory()));
        fill(result, seen, lim, sameField("brand", base.getBrand()));
        fill(result, seen, lim, null);

        return searchService.toSummaries(result);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private Product findPublished(Long id) {
        return productRepository.findById(id)
                .filter(pricingService::isPurchasable)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    private List<VariantInfo> toVariantInfos(Long productId) {
        return variantRepository.findByProductId(productId).stream()
                .map(this::toVariantInfo)
                .toList();
    }

    private VariantInfo toVariantInfo(ProductVariant v) {
        int stock = v.getStock() == null ? 0 : v.getStock();
        return new VariantInfo(
                v.getId(),
                v.getColor(),
                v.getSize(),
                stock,
                stock > 0,
                v.getSku(),
                v.getImageUrl()
        );
    }

    private Specification<Product> sameField(String field, String value) {
        if (!hasText(value)) {
            return null;
        }
        String lower = value.trim().toLowerCase(Locale.ROOT);
        return (root, query, cb) ->
                cb.equal(cb.lower(root.<String>get(field)), lower);
    }

    private void fill(
            List<Product> out,
            Set<Long> seen,
            int lim,
            Specification<Product> extra) {

        if (out.size() >= lim) {
            return;
        }

        Specification<Product> spec = SearchService.publishedSpec();
        if (extra != null) {
            spec = spec.and(extra);
        }

        Page<Product> page = productRepository.findAll(
                spec,
                PageRequest.of(0, lim + seen.size(),
                        Sort.by(Sort.Order.desc("id"))));

        for (Product p : page.getContent()) {
            if (out.size() >= lim) {
                break;
            }
            if (seen.add(p.getId())) {
                out.add(p);
            }
        }
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
}