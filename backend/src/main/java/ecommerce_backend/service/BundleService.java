package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.BundleDtos.AdminBundleLink;
import ecommerce_backend.dto.BundleDtos.AdminBundleView;
import ecommerce_backend.dto.BundleDtos.BundleAddRequest;
import ecommerce_backend.dto.BundleDtos.BundleAddResponse;
import ecommerce_backend.dto.BundleDtos.BundleItem;
import ecommerce_backend.dto.BundleDtos.BundleResponse;
import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductBundle;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.CartRepository;
import ecommerce_backend.repository.ProductBundleRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class BundleService {

    private static final int MAX_LINKS_PER_PRODUCT = 5;
    private static final int FALLBACK_LIMIT = 3;
    private static final int MAX_ADD_AT_ONCE = 6;

    private final ProductBundleRepository bundleRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CartService cartService;
    private final PricingService pricingService;

    public BundleService(
            ProductBundleRepository bundleRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CartRepository cartRepository,
            CartService cartService,
            PricingService pricingService) {

        this.bundleRepository = bundleRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.cartService = cartService;
        this.pricingService = pricingService;
    }

    // =========================================================
    // CUSTOMER: bundle for the product page
    // =========================================================

    @Transactional(readOnly = true)
    public BundleResponse getBundle(Long productId) {

        Product main = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        Map<Long, Offer> offers = pricingService.activeProductOffers();

        List<Product> related;
        String source;

        List<ProductBundle> links =
                bundleRepository.findByProductIdOrderBySortOrderAscIdAsc(productId);

        if (!links.isEmpty()) {

            related = links.stream()
                    .map(ProductBundle::getRelatedProduct)
                    .filter(p -> pricingService.isPurchasable(p))
                    .toList();

            source = "ADMIN";

        } else {

            related = categoryFallback(main);

            source = related.isEmpty() ? "NONE" : "CATEGORY";
        }

        BundleItem mainItem = toItem(main, offers);

        List<BundleItem> items = related.stream()
                .map(p -> toItem(p, offers))
                .toList();

        // Totals cover the main product and every related item that can be bought now.
        List<BundleItem> all = new ArrayList<>();
        all.add(mainItem);
        all.addAll(items);

        int count = 0;
        double totalPrice = 0;
        double totalMrp = 0;

        for (BundleItem item : all) {

            if (!item.inStock()) {
                continue;
            }

            count++;
            totalPrice += item.price();
            totalMrp += item.mrp() != null ? item.mrp() : item.price();
        }

        totalPrice = PricingService.round2(totalPrice);
        totalMrp = PricingService.round2(totalMrp);

        return new BundleResponse(
                mainItem,
                items,
                source,
                count,
                totalPrice,
                totalMrp,
                PricingService.round2(Math.max(0, totalMrp - totalPrice)));
    }

    // =========================================================
    // CUSTOMER: add the bundle to the cart in one call
    // =========================================================

    @Transactional
    public BundleAddResponse addToCart(String email, BundleAddRequest req) {

        User user = requireUser(email);

        if (req == null || req.productIds() == null) {
            throw bad("productIds is required");
        }

        List<Long> ids = req.productIds().stream()
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        if (ids.isEmpty()) {
            throw bad("Select at least one product");
        }

        if (ids.size() > MAX_ADD_AT_ONCE) {
            throw bad("You can add up to " + MAX_ADD_AT_ONCE + " items at once");
        }

        List<String> added = new ArrayList<>();
        List<String> alreadyInCart = new ArrayList<>();
        List<String> unavailable = new ArrayList<>();

        for (Long id : ids) {

            Product product = productRepository.findById(id)
                    .orElseThrow(() -> notFound("Product " + id + " not found"));

            if (!pricingService.isPurchasable(product)
                    || pricingService.available(product) <= 0) {
                unavailable.add(product.getName());
                continue;
            }

            if (cartRepository.findByUserIdAndProductId(user.getId(), id).isPresent()) {
                alreadyInCart.add(product.getName());
                continue;
            }

            cartService.addToCart(user.getId(), id, 1);
            added.add(product.getName());
        }

        if (added.isEmpty() && alreadyInCart.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "None of the selected items are available right now");
        }

        CartResponse cart = cartService.getCart(user.getId(), null);

        return new BundleAddResponse(added, alreadyInCart, unavailable, cart);
    }

    // =========================================================
    // ADMIN: manage the linked products
    // =========================================================

    @Transactional(readOnly = true)
    public AdminBundleView adminView(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        return buildAdminView(product);
    }

    @Transactional
    public AdminBundleView adminAdd(Long productId, Long relatedProductId) {

        if (relatedProductId == null) {
            throw bad("relatedProductId is required");
        }

        if (productId.equals(relatedProductId)) {
            throw bad("A product cannot be linked to itself");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        Product related = productRepository.findById(relatedProductId)
                .orElseThrow(() -> notFound("Related product not found"));

        if (Boolean.TRUE.equals(related.getArchived())) {
            throw bad("An archived product cannot be added to a bundle");
        }

        if (bundleRepository.existsByProductIdAndRelatedProductId(
                productId, relatedProductId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This product is already in the bundle");
        }

        List<ProductBundle> current =
                bundleRepository.findByProductIdOrderBySortOrderAscIdAsc(productId);

        if (current.size() >= MAX_LINKS_PER_PRODUCT) {
            throw bad("A product can have up to " + MAX_LINKS_PER_PRODUCT
                    + " bundle items");
        }

        int nextOrder = current.stream()
                .map(ProductBundle::getSortOrder)
                .filter(Objects::nonNull)
                .max(Integer::compare)
                .orElse(0) + 1;

        ProductBundle link = new ProductBundle();
        link.setProduct(product);
        link.setRelatedProduct(related);
        link.setSortOrder(nextOrder);
        bundleRepository.save(link);

        return buildAdminView(product);
    }

    @Transactional
    public AdminBundleView adminRemove(Long productId, Long relatedProductId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        ProductBundle link = bundleRepository
                .findByProductIdAndRelatedProductId(productId, relatedProductId)
                .orElseThrow(() -> notFound("This product is not in the bundle"));

        bundleRepository.delete(link);

        return buildAdminView(product);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private AdminBundleView buildAdminView(Product product) {

        List<AdminBundleLink> links = bundleRepository
                .findByProductIdOrderBySortOrderAscIdAsc(product.getId())
                .stream()
                .map(l -> {
                    Product p = l.getRelatedProduct();

                    return new AdminBundleLink(
                            l.getId(),
                            p.getId(),
                            p.getName(),
                            p.getSku(),
                            p.getImageUrl(),
                            p.getPrice(),
                            p.getStock(),
                            p.getStatus(),
                            l.getSortOrder());
                })
                .toList();

        return new AdminBundleView(
                product.getId(),
                product.getName(),
                MAX_LINKS_PER_PRODUCT,
                links);
    }

    // No links set by the admin: show a few in-stock products of the same category.
    private List<Product> categoryFallback(Product main) {

        String category = main.getCategory();

        if (category == null || category.isBlank()) {
            return List.of();
        }

        return productRepository.findAll(SearchService.publishedSpec()).stream()
                .filter(p -> !p.getId().equals(main.getId()))
                .filter(p -> category.equalsIgnoreCase(p.getCategory()))
                .filter(p -> pricingService.available(p) > 0)
                .sorted(Comparator.comparing(Product::getId, Comparator.reverseOrder()))
                .limit(FALLBACK_LIMIT)
                .toList();
    }

    private BundleItem toItem(Product p, Map<Long, Offer> offers) {

        PricingService.Price price = pricingService.priceFor(p, offers);
        int available = pricingService.available(p);
        boolean purchasable = pricingService.isPurchasable(p);

        return new BundleItem(
                p.getId(),
                p.getName(),
                p.getBrand(),
                p.getImageUrl(),
                price.price(),
                price.mrp(),
                price.discountPercent(),
                purchasable && available > 0,
                Math.max(available, 0),
                purchasable);
    }

    private User requireUser(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));

        if (Boolean.TRUE.equals(user.getIsBlocked())
                || Boolean.TRUE.equals(user.getIsDeleted())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Your account cannot perform this action");
        }

        return user;
    }

    private static ResponseStatusException bad(String m) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, m);
    }

    private static ResponseStatusException notFound(String m) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, m);
    }
}