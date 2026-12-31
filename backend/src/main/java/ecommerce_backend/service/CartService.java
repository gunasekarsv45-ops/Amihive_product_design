package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CartDtos.CartLine;
import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.dto.SearchDtos.ProductSummary;
import ecommerce_backend.entity.CartItem;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.CartRepository;
import ecommerce_backend.repository.OfferRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class CartService {

    private static final int MAX_QTY_PER_ITEM = 99;
    private static final double FREE_DELIVERY_THRESHOLD = 1999.0;
    private static final double DELIVERY_CHARGE = 99.0;
    private static final double GST_PERCENT = 18.0;

    private record CouponResult(
            String code,
            boolean applied,
            String message,
            double discount,
            boolean freeDelivery) {
    }

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final PricingService pricingService;
    private final SearchService searchService;

    public CartService(
            CartRepository cartRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            OfferRepository offerRepository,
            PricingService pricingService,
            SearchService searchService) {

        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
        this.pricingService = pricingService;
        this.searchService = searchService;
    }

    // =========================================================
    // EXISTING METHODS (signatures unchanged)
    // =========================================================

    public List<CartItem> getCartByUserId(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    @Transactional
    public CartItem addToCart(Long userId, Long productId, Integer quantity) {

        int qty = quantity == null ? 1 : quantity;
        if (qty < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Quantity must be at least 1");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        if (!pricingService.isPurchasable(product)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "This product is not available");
        }

        CartItem existing = cartRepository
                .findByUserIdAndProductId(userId, productId)
                .orElse(null);

        int newQty = (existing == null || existing.getQuantity() == null
                ? 0 : existing.getQuantity()) + qty;

        checkStock(product, newQty);

        if (existing != null) {
            existing.setQuantity(newQty);
            return cartRepository.save(existing);
        }

        return cartRepository.save(new CartItem(user, product, qty));
    }

    @Transactional
    public CartItem updateQuantity(Long cartItemId, Long userId, Integer quantity) {

        CartItem item = findOwnedItem(cartItemId, userId);

        if (quantity == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Quantity is required");
        }

        if (quantity <= 0) {
            cartRepository.deleteById(cartItemId);
            return null;
        }

        checkStock(item.getProduct(), quantity);

        item.setQuantity(quantity);
        return cartRepository.save(item);
    }

    @Transactional
    public void removeFromCart(Long cartItemId, Long userId) {
        findOwnedItem(cartItemId, userId);
        cartRepository.deleteById(cartItemId);
    }

    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    // =========================================================
    // NEW: FULL CART WITH TOTALS
    // =========================================================

    @Transactional(readOnly = true)
    public int getItemCount(Long userId) {
        return cartRepository.findByUserIdOrderByIdAsc(userId).stream()
                .mapToInt(i -> i.getQuantity() == null ? 1 : i.getQuantity())
                .sum();
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId, String couponCode) {

        List<CartItem> items = cartRepository.findByUserIdOrderByIdAsc(userId);
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        List<CartLine> lines = new ArrayList<>();
        Map<Long, Double> lineTotals = new HashMap<>();

        double subtotal = 0;
        double savings = 0;
        int itemCount = 0;
        boolean hasIssues = false;

        for (CartItem item : items) {

            Product p = item.getProduct();
            int qty = item.getQuantity() == null ? 1 : item.getQuantity();

            PricingService.Price price = pricingService.priceFor(p, offers);
            int available = pricingService.available(p);
            boolean purchasable = pricingService.isPurchasable(p);

            String issue = null;
            if (!purchasable) {
                issue = "No longer available";
            } else if (available <= 0) {
                issue = "Out of stock";
            } else if (qty > available) {
                issue = "Only " + available + " left";
            }

            boolean counted = purchasable && available > 0;
            double lineTotal = PricingService.round2(price.price() * qty);

            if (counted) {
                subtotal += lineTotal;
                if (price.mrp() != null) {
                    savings += (price.mrp() - price.price()) * qty;
                }
                lineTotals.merge(p.getId(), lineTotal, Double::sum);
            }

            if (issue != null) {
                hasIssues = true;
            }
            itemCount += qty;

            lines.add(new CartLine(
                    item.getId(),
                    p.getId(),
                    p.getName(),
                    p.getBrand(),
                    p.getCategory(),
                    p.getVariant(),
                    p.getSku(),
                    p.getImageUrl(),
                    price.price(),
                    price.mrp(),
                    price.discountPercent(),
                    qty,
                    lineTotal,
                    available,
                    counted ? Math.min(available, MAX_QTY_PER_ITEM) : 0,
                    available > 0,
                    purchasable,
                    issue
            ));
        }

        subtotal = PricingService.round2(subtotal);
        savings = PricingService.round2(savings);

        CouponResult coupon = evaluateCoupon(couponCode, subtotal, lineTotals);

        double payable = PricingService.round2(subtotal - coupon.discount());
        boolean empty = subtotal <= 0;
        boolean freeByAmount = payable >= FREE_DELIVERY_THRESHOLD;

        double delivery = (empty || coupon.freeDelivery() || freeByAmount)
                ? 0 : DELIVERY_CHARGE;

        double amountToFree = (empty || freeByAmount || coupon.freeDelivery())
                ? 0 : PricingService.round2(FREE_DELIVERY_THRESHOLD - payable);

        double total = PricingService.round2(payable + delivery);

        // GST is inclusive in price (same formula the frontend preview used)
        double tax = Math.round(total * GST_PERCENT / (100.0 + GST_PERCENT));

        return new CartResponse(
                lines,
                itemCount,
                subtotal,
                savings,
                coupon.code(),
                coupon.applied(),
                coupon.message(),
                coupon.discount(),
                PricingService.round2(savings + coupon.discount()),
                delivery,
                FREE_DELIVERY_THRESHOLD,
                amountToFree,
                tax,
                total,
                hasIssues
        );
    }

    // =========================================================
    // NEW: ACCESSORIES / RECOMMENDATIONS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ProductSummary> recommendations(Long userId, Integer limit) {

        int lim = (limit == null || limit < 1) ? 6 : Math.min(limit, 12);

        List<CartItem> items = cartRepository.findByUserIdOrderByIdAsc(userId);

        Set<Long> inCart = items.stream()
                .map(i -> i.getProduct().getId())
                .collect(Collectors.toSet());

        Set<String> cartCategories = items.stream()
                .map(i -> i.getProduct().getCategory())
                .filter(Objects::nonNull)
                .map(c -> c.toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

        List<Product> picks = productRepository
                .findAll(SearchService.publishedSpec()).stream()
                .filter(p -> !inCart.contains(p.getId()))
                .filter(p -> pricingService.available(p) > 0)
                .sorted(Comparator
                        .comparingInt((Product p) -> affinity(p, cartCategories))
                        .reversed()
                        .thenComparing(Product::getId, Comparator.reverseOrder()))
                .limit(lim)
                .toList();

        return searchService.toSummaries(picks);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private int affinity(Product p, Set<String> cartCategories) {
        String category = p.getCategory() == null
                ? "" : p.getCategory().toLowerCase(Locale.ROOT);

        if (category.contains("accessor") || category.contains("strap")) {
            return 2;
        }
        return cartCategories.contains(category) ? 1 : 0;
    }

    private CartItem findOwnedItem(Long cartItemId, Long userId) {

        CartItem item = cartRepository.findById(cartItemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart item not found"));

        // 404 (not 403) so other users' item ids can't be probed
        if (!item.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Cart item not found");
        }
        return item;
    }

    private void checkStock(Product product, int wantedQty) {

        int available = pricingService.available(product);

        if (available <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, product.getName() + " is out of stock");
        }
        if (wantedQty > MAX_QTY_PER_ITEM) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum " + MAX_QTY_PER_ITEM + " units per item");
        }
        if (wantedQty > available) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only " + available + " unit(s) of " + product.getName() + " available");
        }
    }

    private CouponResult evaluateCoupon(
            String raw,
            double subtotal,
            Map<Long, Double> lineTotals) {

        if (raw == null || raw.isBlank()) {
            return new CouponResult(null, false, null, 0, false);
        }

        String code = raw.trim().toUpperCase(Locale.ROOT);

        Optional<Offer> found = offerRepository.findByCouponCodeIgnoreCase(code);
        if (found.isEmpty()) {
            return rejected(code, "Invalid coupon code");
        }

        Offer offer = found.get();
        LocalDateTime now = LocalDateTime.now();

        if (offer.isPaused()
                || now.isBefore(offer.getStartDate())
                || now.isAfter(offer.getEndDate())) {
            return rejected(code, "This coupon is not active");
        }

        if (offer.getUsageLimit() != null
                && offer.getUsageCount() != null
                && offer.getUsageCount() >= offer.getUsageLimit()) {
            return rejected(code, "This coupon has reached its usage limit");
        }

        String audience = offer.getAudience();
        if (audience != null && !audience.isBlank()
                && !"ALL_CUSTOMERS".equalsIgnoreCase(audience)) {
            return rejected(code, "This coupon is not available for your account");
        }

        if (subtotal <= 0) {
            return rejected(code, "Your cart is empty");
        }

        double base = subtotal;
        if (offer.getProduct() != null) {
            Double productBase = lineTotals.get(offer.getProduct().getId());
            if (productBase == null) {
                return rejected(code, "This coupon doesn't apply to items in your cart");
            }
            base = productBase;
        }

        double min = offer.getMinOrderValue() == null ? 0 : offer.getMinOrderValue();
        if (subtotal < min) {
            return rejected(code, "Add ₹"
                    + Math.round(min - subtotal) + " more to use this coupon");
        }

        if (pricingService.isShipping(offer)) {
            return new CouponResult(code, true, "Free delivery applied", 0, true);
        }

        double discount = Math.min(pricingService.discountAmount(offer, base), base);

        return new CouponResult(code, true, "Coupon applied", discount, false);
    }

    private CouponResult rejected(String code, String message) {
        return new CouponResult(code, false, message, 0, false);
    }
}