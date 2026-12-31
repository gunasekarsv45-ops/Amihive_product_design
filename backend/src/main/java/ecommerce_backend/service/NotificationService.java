package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.entity.Notification;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.NotificationRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class NotificationService {

    private static final Logger log =
            LoggerFactory.getLogger(NotificationService.class);

    // notifications.title and notifications.message are varchar(255)
    private static final int MAX_TITLE_LENGTH = 255;
    private static final int MAX_MESSAGE_LENGTH = 255;

    private static final String CUSTOMER_ROLE = "USER";

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository =
                notificationRepository;
        this.userRepository = userRepository;
    }

    public List<Notification> getNotifications(
            Long userId) {

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUnreadNotifications(
            Long userId) {

        return notificationRepository
                .findByUserIdAndReadFalseOrderByCreatedAtDesc(
                        userId);
    }

    public long getUnreadCount(
            Long userId) {

        return notificationRepository
                .countByUserIdAndReadFalse(userId);
    }

    public Notification createNotification(
            User user,
            String title,
            String message,
            String type) {

        Notification notification =
                new Notification();

        notification.setUser(user);
        notification.setTitle(
                truncate(title, MAX_TITLE_LENGTH));
        notification.setMessage(
                truncate(message, MAX_MESSAGE_LENGTH));
        notification.setType(type);
        notification.setRead(false);
        notification.setCreatedAt(
                LocalDateTime.now());

        Notification savedNotification =
                notificationRepository.save(
                        notification);

        log.info(
                "Notification created | notificationId={} | userId={} | type={}",
                savedNotification.getId(),
                user != null
                        ? user.getId()
                        : null,
                type
        );

        return savedNotification;
    }

    // ---------------------------------------------------------
    // Same as createNotification, but a notification problem
    // never breaks the main action (order, return, coupon...).
    // ---------------------------------------------------------

    public void createNotificationSafely(
            User user,
            String title,
            String message,
            String type) {

        if (user == null) {
            return;
        }

        try {

            createNotification(
                    user,
                    title,
                    message,
                    type);

        } catch (RuntimeException e) {

            log.warn(
                    "Notification could not be created | userId={} | type={} | reason={}",
                    user.getId(),
                    type,
                    e.getMessage()
            );
        }
    }

    // ---------------------------------------------------------
    // One notification for every active customer
    // (used for new coupons / offers)
    // ---------------------------------------------------------

    @Transactional
    public int notifyAllCustomers(
            String title,
            String message,
            String type) {

        List<User> customers =
                userRepository.findByRoleAndNotDeleted(
                        CUSTOMER_ROLE);

        LocalDateTime now = LocalDateTime.now();

        List<Notification> notifications =
                new ArrayList<>();

        for (User customer : customers) {

            Notification notification =
                    new Notification();

            notification.setUser(customer);
            notification.setTitle(
                    truncate(title, MAX_TITLE_LENGTH));
            notification.setMessage(
                    truncate(message, MAX_MESSAGE_LENGTH));
            notification.setType(type);
            notification.setRead(false);
            notification.setCreatedAt(now);

            notifications.add(notification);
        }

        notificationRepository.saveAll(
                notifications);

        log.info(
                "Notification sent to all customers | type={} | count={}",
                type,
                notifications.size()
        );

        return notifications.size();
    }

    public Notification markAsRead(
            Long notificationId,
            Long userId) {

        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"));

        if (notification.getUser() == null ||
                !notification.getUser()
                        .getId()
                        .equals(userId)) {

            throw new RuntimeException(
                    "You can only update your own notifications");
        }

        notification.setRead(true);

        Notification savedNotification =
                notificationRepository.save(
                        notification);

        log.info(
                "Notification marked as read | notificationId={} | userId={}",
                notificationId,
                userId
        );

        return savedNotification;
    }

    public void markAllAsRead(
            Long userId) {

        List<Notification> notifications =
                notificationRepository
                        .findByUserIdOrderByCreatedAtDesc(
                                userId);

        for (Notification notification :
                notifications) {

            notification.setRead(true);
        }

        notificationRepository.saveAll(
                notifications);

        log.info(
                "All notifications marked as read | userId={} | count={}",
                userId,
                notifications.size()
        );
    }

    public void deleteNotification(
            Long notificationId,
            Long userId) {

        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"));

        if (notification.getUser() == null ||
                !notification.getUser()
                        .getId()
                        .equals(userId)) {

            throw new RuntimeException(
                    "You can only delete your own notifications");
        }

        notificationRepository.delete(
                notification);

        log.info(
                "Notification deleted | notificationId={} | userId={}",
                notificationId,
                userId
        );
    }

    // ---------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------

    private String truncate(
            String value,
            int maxLength) {

        if (value == null) {
            return null;
        }

        String flat = value.replaceAll("\\s+", " ").trim();

        return flat.length() > maxLength
                ? flat.substring(0, maxLength - 3) + "..."
                : flat;
    }
}