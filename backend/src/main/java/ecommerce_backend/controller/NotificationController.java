package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.NotificationResponse;
import ecommerce_backend.entity.Notification;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // ---------------------------------------------------------
    // Get all notifications
    // ---------------------------------------------------------

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationResponse>>>
            getNotifications(
                    Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        List<Notification> notifications =
                notificationService
                        .getNotifications(user.getId());

        List<NotificationResponse> response =
                notifications.stream()
                        .map(NotificationResponse::new)
                        .toList();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Notifications retrieved successfully",
                        response,
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Get unread notifications
    // ---------------------------------------------------------

    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>>
            getUnreadNotifications(
                    Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        List<Notification> notifications =
                notificationService
                        .getUnreadNotifications(user.getId());

        List<NotificationResponse> response =
                notifications.stream()
                        .map(NotificationResponse::new)
                        .toList();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Unread notifications retrieved successfully",
                        response,
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Get unread notification count
    // ---------------------------------------------------------

    @GetMapping("/unread/count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        long count =
                notificationService
                        .getUnreadCount(user.getId());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Unread notification count retrieved successfully",
                        count,
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Mark notification as read
    // ---------------------------------------------------------

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>>
            markAsRead(
                    @PathVariable Long notificationId,
                    Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        Notification notification =
                notificationService.markAsRead(
                        notificationId,
                        user.getId());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Notification marked as read",
                        new NotificationResponse(notification),
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Mark all notifications as read
    // ---------------------------------------------------------

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        notificationService.markAllAsRead(
                user.getId());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "All notifications marked as read",
                        null,
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Delete notification
    // ---------------------------------------------------------

    @DeleteMapping("/{notificationId}")
    public ResponseEntity<ApiResponse<Void>>
            deleteNotification(
                    @PathVariable Long notificationId,
                    Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        notificationService.deleteNotification(
                notificationId,
                user.getId());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Notification deleted successfully",
                        null,
                        null
                )
        );
    }

    // ---------------------------------------------------------
    // Get authenticated user from JWT
    // ---------------------------------------------------------

    private User getAuthenticatedUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new RuntimeException(
                    "User not authenticated");
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));
    }
}