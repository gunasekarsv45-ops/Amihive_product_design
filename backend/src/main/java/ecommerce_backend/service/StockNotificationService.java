package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.NotifyMeDtos.DemandSummary;
import ecommerce_backend.dto.NotifyMeDtos.MyAlert;
import ecommerce_backend.dto.NotifyMeDtos.NotifyStatus;
import ecommerce_backend.dto.NotifyMeDtos.ProductDemand;
import ecommerce_backend.dto.NotifyMeDtos.SubscribeResult;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.StockNotification;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.StockNotificationRepository;
import ecommerce_backend.repository.UserRepository;

/**
 * Notify Me (Back in Stock).
 *
 * Restocks are detected by a background job (BackInStockScheduler) that
 * looks at the real stock of every product somebody is waiting for. This way
 * every way stock can go up (admin edit, stock adjustment, vendor purchase
 * order receiving, bulk import, cancelled order, return) is covered without
 * touching those services.
 */
@Service
public class StockNotificationService {

    private static final Logger log =
            LoggerFactory.getLogger(StockNotificationService.class);

    private static final String NOTIFICATION_TYPE = "BACK_IN_STOCK";

    private record PendingMail(String email, String productName, Long productId) {
    }

    private final StockNotificationRepository notifyRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PricingService pricingService;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public StockNotificationService(
            StockNotificationRepository notifyRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            PricingService pricingService,
            NotificationService notificationService,
            EmailService emailService) {

        this.notifyRepository = notifyRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.pricingService = pricingService;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    // =========================================================
    // CUSTOMER
    // =========================================================

    @Transactional
    public SubscribeResult subscribe(String email, Long productId) {

        User user = requireUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        if (Boolean.TRUE.equals(product.getArchived())
                || !pricingService.isPurchasable(product)) {
            throw bad("This product is not available");
        }

        if (isInStock(product)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This product is in stock now. You can add it to your cart.");
        }

        StockNotification existing = notifyRepository
                .findByProductIdAndUserId(productId, user.getId())
                .orElse(null);

        if (existing != null) {

            // already waiting
            if (!existing.isNotified()) {
                return new SubscribeResult(
                        new NotifyStatus(productId, true, false), false);
            }

            // alerted before, product sold out again: arm it again
            existing.setNotified(false);
            existing.setNotifiedAt(null);
            existing.setCreatedAt(LocalDateTime.now());
            notifyRepository.save(existing);

            return new SubscribeResult(
                    new NotifyStatus(productId, true, false), true);
        }

        StockNotification row = new StockNotification();
        row.setProduct(product);
        row.setUser(user);
        row.setNotified(false);
        row.setCreatedAt(LocalDateTime.now());
        notifyRepository.save(row);

        return new SubscribeResult(
                new NotifyStatus(productId, true, false), true);
    }

    @Transactional
    public NotifyStatus unsubscribe(String email, Long productId) {

        User user = requireUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        notifyRepository.findByProductIdAndUserId(productId, user.getId())
                .ifPresent(notifyRepository::delete);

        return new NotifyStatus(productId, false, isInStock(product));
    }

    @Transactional(readOnly = true)
    public NotifyStatus status(String email, Long productId) {

        User user = requireUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        boolean subscribed = notifyRepository
                .findByProductIdAndUserId(productId, user.getId())
                .map(s -> !s.isNotified())
                .orElse(false);

        return new NotifyStatus(productId, subscribed, isInStock(product));
    }

    @Transactional(readOnly = true)
    public List<MyAlert> myAlerts(String email) {

        User user = requireUser(email);

        return notifyRepository
                .findByUserIdAndNotifiedFalseOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(s -> new MyAlert(
                        s.getProduct().getId(),
                        s.getProduct().getName(),
                        s.getProduct().getImageUrl(),
                        isInStock(s.getProduct()),
                        s.getCreatedAt()))
                .toList();
    }

    // =========================================================
    // ADMIN
    // =========================================================

    @Transactional(readOnly = true)
    public DemandSummary adminSummary() {

        List<Object[]> rows = notifyRepository.demandByProduct();

        Map<Long, long[]> counts = new HashMap<>();

        for (Object[] r : rows) {
            counts.put(
                    ((Number) r[0]).longValue(),
                    new long[] {
                            ((Number) r[1]).longValue(),
                            ((Number) r[2]).longValue()
                    });
        }

        List<ProductDemand> list = new ArrayList<>();
        long totalWaiting = 0;

        for (Product p : productRepository.findAllById(counts.keySet())) {

            long[] c = counts.get(p.getId());
            totalWaiting += c[0];

            list.add(new ProductDemand(
                    p.getId(),
                    p.getName(),
                    p.getSku(),
                    p.getImageUrl(),
                    p.getStock(),
                    c[0],
                    c[1]));
        }

        list.sort(Comparator
                .comparingLong(ProductDemand::waiting).reversed()
                .thenComparing(Comparator.comparingLong(ProductDemand::notified).reversed()));

        return new DemandSummary(totalWaiting, list.size(), list);
    }

    // =========================================================
    // RESTOCK JOB (also callable by admin: "send alerts now")
    // =========================================================

    /**
     * For every product with waiting customers that is back in stock:
     * one in-app notification + one email per customer, then mark done.
     * Returns how many customers were alerted.
     */
    @Transactional
    public int processRestocks() {

        List<Long> productIds = notifyRepository.findProductIdsWithWaiting();

        if (productIds.isEmpty()) {
            return 0;
        }

        List<PendingMail> mails = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        int alerted = 0;

        for (Long productId : productIds) {

            Product product = productRepository.findById(productId).orElse(null);

            if (product == null || !isInStock(product)) {
                continue;
            }

            List<StockNotification> waiting =
                    notifyRepository.findByProductIdAndNotifiedFalse(productId);

            for (StockNotification row : waiting) {

                row.setNotified(true);
                row.setNotifiedAt(now);

                User user = row.getUser();

                if (user == null
                        || Boolean.TRUE.equals(user.getIsBlocked())
                        || Boolean.TRUE.equals(user.getIsDeleted())) {
                    continue;
                }

                notificationService.createNotificationSafely(
                        user,
                        product.getName() + " is back in stock",
                        "Good news! " + product.getName()
                                + " is available again. Order now before it sells out.",
                        NOTIFICATION_TYPE);

                mails.add(new PendingMail(
                        user.getEmail(), product.getName(), product.getId()));

                alerted++;
            }

            notifyRepository.saveAll(waiting);
        }

        if (!mails.isEmpty()) {
            // send emails only after the database changes are committed
            afterCommit(() -> {
                for (PendingMail m : mails) {
                    emailService.sendBackInStockEmail(
                            m.email(), m.productName(), m.productId());
                }
            });
        }

        if (alerted > 0) {
            log.info("Back in stock alerts sent | customers={}", alerted);
        }

        return alerted;
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private boolean isInStock(Product product) {

        return pricingService.isPurchasable(product)
                && pricingService.available(product) > 0;
    }

    private void afterCommit(Runnable task) {

        if (TransactionSynchronizationManager.isSynchronizationActive()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            task.run();
                        }
                    });

        } else {

            task.run();
        }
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