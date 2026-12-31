package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.SupportReplyRequest;
import ecommerce_backend.dto.SupportReplyResponse;
import ecommerce_backend.dto.SupportTicketRequest;
import ecommerce_backend.dto.SupportTicketResponse;
import ecommerce_backend.entity.SupportReply;
import ecommerce_backend.entity.SupportTicket;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.SupportReplyRepository;
import ecommerce_backend.repository.SupportTicketRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final SupportReplyRepository supportReplyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private static final List<String> VALID_STATUSES =
            List.of("OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED");

    private static final List<String> VALID_PRIORITIES =
            List.of("LOW", "MEDIUM", "HIGH", "URGENT");

    public SupportTicketService(
            SupportTicketRepository supportTicketRepository,
            SupportReplyRepository supportReplyRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.supportTicketRepository = supportTicketRepository;
        this.supportReplyRepository = supportReplyRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CREATE TICKET
    // =========================================================

    public SupportTicketResponse createTicket(
            SupportTicketRequest request) {

        if (request.getCustomerId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Customer ID is required");
        }

        if (request.getSubject() == null ||
                request.getSubject().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket subject is required");
        }

        if (request.getDescription() == null ||
                request.getDescription().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket description is required");
        }

        User customer = userRepository
                .findById(request.getCustomerId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Customer not found"));

        if (customer.getRole() == null ||
                !"USER".equalsIgnoreCase(customer.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not a customer");
        }

        String priority = request.getPriority();

        if (priority == null || priority.isBlank()) {
            priority = "MEDIUM";
        }

        validatePriority(priority);

        SupportTicket ticket = new SupportTicket();

        ticket.setCustomer(customer);
        ticket.setSubject(request.getSubject().trim());
        ticket.setDescription(request.getDescription().trim());
        ticket.setStatus("OPEN");
        ticket.setPriority(priority.trim().toUpperCase());

        LocalDateTime now = LocalDateTime.now();

        ticket.setCreatedAt(now);
        ticket.setUpdatedAt(now);

        SupportTicket saved =
                supportTicketRepository.save(ticket);

        return new SupportTicketResponse(saved);
    }

    // =========================================================
    // GET ALL TICKETS
    // =========================================================

    public List<SupportTicketResponse> getAllTickets() {

        return supportTicketRepository.findAll()
                .stream()
                .map(SupportTicketResponse::new)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET TICKETS BY FILTER
    // =========================================================

    public List<SupportTicketResponse> getTicketsByStatus(
            String status) {

        validateStatus(status);

        return supportTicketRepository
                .findByStatus(status.trim().toUpperCase())
                .stream()
                .map(SupportTicketResponse::new)
                .collect(Collectors.toList());
    }

    public List<SupportTicketResponse> getTicketsByPriority(
            String priority) {

        validatePriority(priority);

        return supportTicketRepository
                .findByPriority(priority.trim().toUpperCase())
                .stream()
                .map(SupportTicketResponse::new)
                .collect(Collectors.toList());
    }

    public List<SupportTicketResponse> searchTickets(
            String keyword) {

        if (keyword == null || keyword.isBlank()) {
            return getAllTickets();
        }

        return supportTicketRepository
                .findBySubjectContainingIgnoreCase(keyword.trim())
                .stream()
                .map(SupportTicketResponse::new)
                .collect(Collectors.toList());
    }

    public List<SupportTicketResponse> getTicketsByAssignedUser(
            Long userId) {

        return supportTicketRepository
                .findByAssignedTo_Id(userId)
                .stream()
                .map(SupportTicketResponse::new)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET SINGLE TICKET
    // =========================================================

    public Optional<SupportTicketResponse> getTicketById(
            Long id) {

        return supportTicketRepository
                .findById(id)
                .map(SupportTicketResponse::new);
    }

    // =========================================================
    // UPDATE STATUS  (+ customer inbox notification when the
    // ticket becomes RESOLVED or CLOSED)
    // =========================================================

    public Optional<SupportTicketResponse> updateStatus(
            Long id,
            String status) {

        validateStatus(status);

        return supportTicketRepository
                .findById(id)
                .map(ticket -> {

                    String previousStatus =
                            ticket.getStatus();

                    String newStatus =
                            status.trim().toUpperCase();

                    ticket.setStatus(newStatus);

                    ticket.setUpdatedAt(
                            LocalDateTime.now());

                    SupportTicket updated =
                            supportTicketRepository.save(ticket);

                    boolean changed =
                            previousStatus == null ||
                            !previousStatus.equalsIgnoreCase(
                                    newStatus);

                    if (changed) {
                        notifyTicketStatus(updated, newStatus);
                    }

                    return new SupportTicketResponse(updated);
                });
    }

    // =========================================================
    // UPDATE PRIORITY
    // =========================================================

    public Optional<SupportTicketResponse> updatePriority(
            Long id,
            String priority) {

        validatePriority(priority);

        return supportTicketRepository
                .findById(id)
                .map(ticket -> {

                    ticket.setPriority(
                            priority.trim().toUpperCase());

                    ticket.setUpdatedAt(
                            LocalDateTime.now());

                    SupportTicket updated =
                            supportTicketRepository.save(ticket);

                    return new SupportTicketResponse(updated);
                });
    }

    // =========================================================
    // ASSIGN TICKET
    // =========================================================

    public Optional<SupportTicketResponse> assignTicket(
            Long ticketId,
            Long assignedToId) {

        if (assignedToId == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assigned user ID is required");
        }

        User assignedUser = userRepository
                .findById(assignedToId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assigned user not found"));

        String role = assignedUser.getRole();

        if (role == null ||
                (!"ADMIN".equalsIgnoreCase(role)
                        && !"STAFF".equalsIgnoreCase(role))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket can only be assigned to ADMIN or STAFF");
        }

        return supportTicketRepository
                .findById(ticketId)
                .map(ticket -> {

                    ticket.setAssignedTo(assignedUser);

                    if ("OPEN".equalsIgnoreCase(
                            ticket.getStatus())) {

                        ticket.setStatus("IN_PROGRESS");
                    }

                    ticket.setUpdatedAt(
                            LocalDateTime.now());

                    SupportTicket updated =
                            supportTicketRepository.save(ticket);

                    return new SupportTicketResponse(updated);
                });
    }

    // =========================================================
    // ADD ADMIN REPLY  (+ customer inbox notification)
    // =========================================================

    @Transactional
    public SupportReplyResponse addAdminReply(
            Long ticketId,
            Long adminId,
            SupportReplyRequest request) {

        if (request.getMessage() == null ||
                request.getMessage().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reply message is required");
        }

        SupportTicket ticket =
                supportTicketRepository
                        .findById(ticketId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Ticket not found"));

        User admin =
                userRepository
                        .findById(adminId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Admin user not found"));

        String role = admin.getRole();

        if (role == null ||
                (!"ADMIN".equalsIgnoreCase(role)
                        && !"STAFF".equalsIgnoreCase(role))) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only ADMIN or STAFF can reply to tickets");
        }

        String messageText = request.getMessage().trim();

        SupportReply reply = new SupportReply();

        reply.setTicket(ticket);
        reply.setSender(admin);
        reply.setSenderType("ADMIN");
        reply.setMessage(messageText);
        reply.setCreatedAt(LocalDateTime.now());

        SupportReply saved =
                supportReplyRepository.save(reply);

        // If ticket was OPEN, replying means support has started
        if ("OPEN".equalsIgnoreCase(ticket.getStatus())) {
            ticket.setStatus("IN_PROGRESS");
        }

        // Find the customer account for this ticket:
        // 1) linked customer (logged-in submit), else
        // 2) a customer account with the same contact email (guest submit)
        User customer = resolveCustomerForTicket(ticket);

        if (customer != null) {

            if (ticket.getCustomer() == null) {
                ticket.setCustomer(customer);
            }

            String ref = ticketReference(ticket);

            notificationService.createNotification(
                    customer,
                    "Reply to your query " + ref,
                    "Our support team replied to your query "
                            + ref + ": " + buildPreview(messageText),
                    "SUPPORT_REPLY");
        }

        ticket.setUpdatedAt(LocalDateTime.now());
        supportTicketRepository.save(ticket);

        return new SupportReplyResponse(saved);
    }

    // =========================================================
    // GET REPLIES
    // =========================================================

    public List<SupportReplyResponse> getReplies(
            Long ticketId) {

        if (!supportTicketRepository.existsById(ticketId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Ticket not found");
        }

        return supportReplyRepository
                .findByTicket_IdOrderByCreatedAtAsc(ticketId)
                .stream()
                .map(SupportReplyResponse::new)
                .collect(Collectors.toList());
    }

    // =========================================================
    // DELETE TICKET
    // =========================================================

    public boolean deleteTicket(Long id) {

        if (!supportTicketRepository.existsById(id)) {
            return false;
        }

        // Delete replies first because they reference ticket
        List<SupportReply> replies =
                supportReplyRepository
                        .findByTicket_IdOrderByCreatedAtAsc(id);

        if (!replies.isEmpty()) {
            supportReplyRepository.deleteAll(replies);
        }

        supportTicketRepository.deleteById(id);

        return true;
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User resolveCustomerForTicket(SupportTicket ticket) {

        if (ticket.getCustomer() != null) {
            return ticket.getCustomer();
        }

        String email = ticket.getContactEmail();

        if (email == null || email.isBlank()) {
            return null;
        }

        return userRepository
                .findByEmail(email.trim().toLowerCase(Locale.ROOT))
                .filter(u -> "USER".equalsIgnoreCase(u.getRole()))
                .orElse(null);
    }

    private String ticketReference(SupportTicket ticket) {

        return ticket.getTicketNumber() != null
                ? ticket.getTicketNumber()
                : "#" + ticket.getId();
    }

    // Customer inbox message when support marks a query
    // RESOLVED or CLOSED. Other status changes stay silent.
    private void notifyTicketStatus(
            SupportTicket ticket,
            String newStatus) {

        if (!"RESOLVED".equals(newStatus)
                && !"CLOSED".equals(newStatus)) {
            return;
        }

        User customer = resolveCustomerForTicket(ticket);

        if (customer == null) {
            return;
        }

        String ref = ticketReference(ticket);

        if ("RESOLVED".equals(newStatus)) {

            notificationService.createNotificationSafely(
                    customer,
                    "Query " + ref + " Resolved",
                    "Your query " + ref
                            + " has been marked as resolved. "
                            + "If you still need help, send a new request from the Help page.",
                    "SUPPORT_UPDATE");

        } else {

            notificationService.createNotificationSafely(
                    customer,
                    "Query " + ref + " Closed",
                    "Your query " + ref + " has been closed.",
                    "SUPPORT_UPDATE");
        }
    }

    // notifications.message is a short text column, keep the preview small
    private String buildPreview(String message) {

        String flat = message.replaceAll("\\s+", " ").trim();

        return flat.length() > 150
                ? flat.substring(0, 147) + "..."
                : flat;
    }

    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateStatus(String status) {

        if (status == null || status.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status is required");
        }

        if (!VALID_STATUSES.contains(
                status.trim().toUpperCase())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status: " + status
                            + ". Must be one of "
                            + VALID_STATUSES);
        }
    }

    private void validatePriority(String priority) {

        if (priority == null || priority.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Priority is required");
        }

        if (!VALID_PRIORITIES.contains(
                priority.trim().toUpperCase())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid priority: " + priority
                            + ". Must be one of "
                            + VALID_PRIORITIES);
        }
    }
}