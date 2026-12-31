package ecommerce_backend.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.SupportReplyRequest;
import ecommerce_backend.dto.SupportReplyResponse;
import ecommerce_backend.dto.SupportTicketAssignRequest;
import ecommerce_backend.dto.SupportTicketPriorityRequest;
import ecommerce_backend.dto.SupportTicketRequest;
import ecommerce_backend.dto.SupportTicketResponse;
import ecommerce_backend.dto.SupportTicketStatusRequest;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.SupportTicketService;

@RestController
@RequestMapping("/api/admin/support/tickets")
public class SupportTicketController {

    private final SupportTicketService supportTicketService;
    private final AdminAuthorizationService adminAuthorizationService;
    private final UserRepository userRepository;

    public SupportTicketController(
            SupportTicketService supportTicketService,
            AdminAuthorizationService adminAuthorizationService,
            UserRepository userRepository) {

        this.supportTicketService = supportTicketService;
        this.adminAuthorizationService = adminAuthorizationService;
        this.userRepository = userRepository;
    }

    // =========================================================
    // ADMIN CHECK
    // =========================================================

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService.isAdmin(
                authentication)) {

            return ResponseEntity.status(403)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Admin access required",
                                    null,
                                    "FORBIDDEN"
                            )
                    );
        }

        return null;
    }

    // =========================================================
    // CREATE TICKET
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createTicket(
            @RequestBody SupportTicketRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        SupportTicketResponse created =
                supportTicketService.createTicket(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket created successfully",
                        created,
                        null
                )
        );
    }

    // =========================================================
    // GET ALL / FILTER / SEARCH TICKETS
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long assignedTo,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SupportTicketResponse> tickets;

        if (keyword != null &&
                !keyword.isBlank()) {

            tickets =
                    supportTicketService
                            .searchTickets(keyword.trim());

        } else if (status != null &&
                !status.isBlank()) {

            tickets =
                    supportTicketService
                            .getTicketsByStatus(status.trim());

        } else if (priority != null &&
                !priority.isBlank()) {

            tickets =
                    supportTicketService
                            .getTicketsByPriority(priority.trim());

        } else if (assignedTo != null) {

            tickets =
                    supportTicketService
                            .getTicketsByAssignedUser(
                                    assignedTo);

        } else {

            tickets =
                    supportTicketService.getAllTickets();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support tickets retrieved successfully",
                        tickets,
                        null
                )
        );
    }

    // =========================================================
    // GET SINGLE TICKET
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getTicketById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<SupportTicketResponse> ticket =
                supportTicketService.getTicketById(id);

        if (ticket.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Support ticket not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket retrieved successfully",
                        ticket.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE STATUS
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody SupportTicketStatusRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        if (request.getStatus() == null ||
                request.getStatus().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Status value is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<SupportTicketResponse> updated =
                supportTicketService.updateStatus(
                        id,
                        request.getStatus());

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Support ticket not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket status updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE PRIORITY
    // =========================================================

    @PutMapping("/{id}/priority")
    public ResponseEntity<?> updatePriority(
            @PathVariable Long id,
            @RequestBody SupportTicketPriorityRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        if (request.getPriority() == null ||
                request.getPriority().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Priority value is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<SupportTicketResponse> updated =
                supportTicketService.updatePriority(
                        id,
                        request.getPriority());

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Support ticket not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket priority updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // ASSIGN TICKET
    // =========================================================

    @PutMapping("/{id}/assign")
    public ResponseEntity<?> assignTicket(
            @PathVariable Long id,
            @RequestBody SupportTicketAssignRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        if (request.getAssignedToId() == null) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Assigned user ID is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<SupportTicketResponse> updated =
                supportTicketService.assignTicket(
                        id,
                        request.getAssignedToId());

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Support ticket not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket assigned successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // ADMIN REPLY
    // =========================================================

    @PostMapping("/{id}/replies")
    public ResponseEntity<?> addReply(
            @PathVariable Long id,
            @RequestBody SupportReplyRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        User admin = getAuthenticatedUser(authentication);

        SupportReplyResponse reply =
                supportTicketService.addAdminReply(
                        id,
                        admin.getId(),
                        request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Admin reply added successfully",
                        reply,
                        null
                )
        );
    }

    // =========================================================
    // GET REPLIES
    // =========================================================

    @GetMapping("/{id}/replies")
    public ResponseEntity<?> getReplies(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SupportReplyResponse> replies =
                supportTicketService.getReplies(id);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket replies retrieved successfully",
                        replies,
                        null
                )
        );
    }

    // =========================================================
    // DELETE TICKET
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTicket(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        boolean deleted =
                supportTicketService.deleteTicket(id);

        if (!deleted) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Support ticket not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Support ticket deleted successfully",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // GET AUTHENTICATED USER
    // =========================================================

    private User getAuthenticatedUser(
            Authentication authentication) {

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Authenticated admin user not found"));
    }
}