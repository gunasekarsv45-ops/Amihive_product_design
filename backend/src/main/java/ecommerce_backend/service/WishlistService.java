package ecommerce_backend.service;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.dto.WishlistItemResponse;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.entity.Wishlist;
import ecommerce_backend.repository.CartRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ReviewStatsRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.repository.WishlistRepository;

@Service
public class WishlistService {

    private record Stats(double average, long count) {
    }

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PricingService pricingService;
    private final ReviewStatsRepository reviewStatsRepository;
    private final CartService cartService;
    private final CartRepository cartRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            PricingService pricingService,
            ReviewStatsRepository reviewStatsRepository,
            CartService cartService,
            CartRepository cartRepository) {

        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.pricingService = pricingService;
        this.reviewStatsRepository = reviewStatsRepository;
        this.cartService = cartService;
        this.cartRepository = cartRepository;
    }

    // =========================================================
    // ADD (idempotent, safe against double clicks)
    // Only Published + non-archived products can be added
    // =========================================================

    @Transactional
    public Wishlist addToWishlist(Long userId, Long productId) {

        findUser(userId);

        productRepository.findById(productId)
                .filter(pricingService::isPurchasable)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                ));

        wishlistRepository.insertIfAbsent(userId, productId);

        return wishlistRepository
                .findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Could not save wishlist item"
                ));
    }

    // =========================================================
    // RAW ROWS (kept for existing callers)
    // =========================================================

    @Transactional(readOnly = true)
    public List<Wishlist> getWishlist(Long userId) {

        return wishlistRepository.findByUser(findUser(userId));
    }

    // =========================================================
    // WISHLIST PAGE (newest first, with price/offer/rating)
    // =========================================================

    @Transactional(readOnly = true)
    public List<WishlistItemResponse> getWishlistItems(Long userId) {

        List<Wishlist> rows =
                wishlistRepository.findByUserIdOrderByIdDesc(userId);

        List<Long> productIds = rows.stream()
                .map(w -> w.getProduct().getId())
                .toList();

        Map<Long, Stats> stats = loadStats(productIds);
        Map<Long, Offer> offers = pricingService.activeProductOffers();

        return rows.stream()
                .map(w -> toItem(w, offers, stats))
                .toList();
    }

    // =========================================================
    // HEART STATE + HEADER COUNT
    // =========================================================

    @Transactional(readOnly = true)
    public List<Long> getWishlistProductIds(Long userId) {

        return wishlistRepository.findByUserIdOrderByIdDesc(userId)
                .stream()
                .map(w -> w.getProduct().getId())
                .toList();
    }

    @Transactional(readOnly = true)
    public long getWishlistCount(Long userId) {

        return wishlistRepository.countByUserId(userId);
    }

    // =========================================================
    // SINGLE ITEM RESPONSE (returned by POST)
    // =========================================================

    @Transactional(readOnly = true)
    public WishlistItemResponse toItem(Wishlist wishlist) {

        Map<Long, Stats> stats =
                loadStats(List.of(wishlist.getProduct().getId()));

        return toItem(wishlist, pricingService.activeProductOffers(), stats);
    }

    // =========================================================
    // REMOVE (idempotent: not in wishlist / product gone -> no error)
    // =========================================================

    @Transactional
    public void removeFromWishlist(Long userId, Long productId) {

        wishlistRepository
                .findByUserIdAndProductId(userId, productId)
                .ifPresent(wishlistRepository::delete);
    }

    @Transactional
    public void clearWishlist(Long userId) {

        wishlistRepository.deleteAllByUserId(userId);
    }

    // =========================================================
    // MOVE TO CART (atomic)
    // - must be in the wishlist, otherwise 404
    // - cart add fails (draft / out of stock) -> wishlist untouched
    // - already in cart -> quantity NOT increased, only removed
    //   from wishlist
    // =========================================================

    @Transactional
    public CartResponse moveToCart(Long userId, Long productId) {

        Wishlist row = wishlistRepository
                .findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product is not in your wishlist"
                ));

        boolean alreadyInCart = cartRepository
                .findByUserIdAndProductId(userId, productId)
                .isPresent();

        if (!alreadyInCart) {
            cartService.addToCart(userId, productId, 1);
        }

        wishlistRepository.delete(row);

        return cartService.getCart(userId, null);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User findUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private Map<Long, Stats> loadStats(Collection<Long> productIds) {

        Map<Long, Stats> out = new HashMap<>();

        if (productIds.isEmpty()) {
            return out;
        }

        for (Object[] row : reviewStatsRepository
                .findPublishedStats(productIds)) {

            Long productId = ((Number) row[0]).longValue();
            double avg = row[1] == null
                    ? 0 : ((Number) row[1]).doubleValue();
            long count = ((Number) row[2]).longValue();

            out.put(productId,
                    new Stats(PricingService.round2(avg), count));
        }

        return out;
    }

    private WishlistItemResponse toItem(
            Wishlist w,
            Map<Long, Offer> offers,
            Map<Long, Stats> stats) {

        Product p = w.getProduct();

        PricingService.Price price = pricingService.priceFor(p, offers);
        int available = pricingService.available(p);
        int lowLevel = p.getReorderLevel() == null ? 10 : p.getReorderLevel();

        Stats s = stats.get(p.getId());

        return new WishlistItemResponse(
                w.getId(),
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
                available,
                available > 0,
                available > 0 && available <= lowLevel,
                pricingService.isPurchasable(p),
                s == null ? 0.0 : s.average(),
                s == null ? 0L : s.count()
        );
    }
}