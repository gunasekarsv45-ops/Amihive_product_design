package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.PublicSupportTicketRequest;
import ecommerce_backend.dto.PublicSupportTicketResponse;
import ecommerce_backend.entity.SupportTicket;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.SupportTicketRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class PublicSupportTicketService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final SupportTicketRepository supportTicketRepository;
    private final UserRepository userRepository;

    public PublicSupportTicketService(
            SupportTicketRepository supportTicketRepository,
            UserRepository userRepository) {

        this.supportTicketRepository = supportTicketRepository;
        this.userRepository = userRepository;
    }

    // =========================================================
    // CREATE TICKET FROM HELP PAGE (guest or logged-in customer)
    // =========================================================

    @Transactional
    public PublicSupportTicketResponse createTicket(
            PublicSupportTicketRequest request,
            Authentication authentication) {

        String fullName = clean(request.getFullName());
        String email = clean(request.getEmail());
        String message = clean(request.getMessage());
        String orderRef = clean(request.getOrderId());
        String rawCategory = clean(request.getCategory());

        // ---------- validation ----------

        if (fullName.length() < 2 || fullName.length() > 100) {
            throw new IllegalArgumentException(
                    "Full name must be between 2 and 100 characters");
        }

        if (email.isEmpty()
                || email.length() > 150
                || !EMAIL_PATTERN.matcher(email).matches()) {

            throw new IllegalArgumentException(
                    "Please enter a valid email address");
        }

        if (message.length() < 10) {
            throw new IllegalArgumentException(
                    "Please describe your query in at least 10 characters");
        }

        if (message.length() > 2000) {
            throw new IllegalArgumentException(
                    "Message must be 2000 characters or fewer");
        }

        if (orderRef.length() > 50) {
            throw new IllegalArgumentException(
                    "Order ID must be 50 characters or fewer");
        }

        String category = normalizeCategory(rawCategory);
        String emailLower = email.toLowerCase(Locale.ROOT);

        // ---------- build ticket ----------

        SupportTicket ticket = new SupportTicket();

        ticket.setContactName(fullName);
        ticket.setContactEmail(emailLower);
        ticket.setCategory(category);
        ticket.setOrderReference(orderRef.isEmpty() ? null : orderRef);

        ticket.setSubject(
                orderRef.isEmpty()
                        ? category
                        : category + " - Order " + orderRef);

        ticket.setDescription(message);
        ticket.setStatus("OPEN");
        ticket.setPriority(
                "Authenticity & Provenance".equals(category)
                        ? "HIGH"
                        : "MEDIUM");

        // 1) logged-in customer (token), else
        // 2) customer account that has the same email (guest submit)
        User customer = resolveLoggedInCustomer(authentication);

        if (customer == null) {
            customer = findCustomerByEmail(emailLower);
        }

        ticket.setCustomer(customer);

        LocalDateTime now = LocalDateTime.now();
        ticket.setCreatedAt(now);
        ticket.setUpdatedAt(now);

        SupportTicket saved = supportTicketRepository.save(ticket);

        // Real ticket number from the generated id
        saved.setTicketNumber("AMI-" + String.format("%05d", saved.getId()));
        saved = supportTicketRepository.save(saved);

        return new PublicSupportTicketResponse(
                saved.getId(),
                saved.getTicketNumber(),
                saved.getStatus(),
                saved.getCategory(),
                saved.getCreatedAt());
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User resolveLoggedInCustomer(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }

        return userRepository
                .findByEmail(authentication.getName())
                .filter(u -> "USER".equalsIgnoreCase(u.getRole()))
                .orElse(null);
    }

    private User findCustomerByEmail(String emailLower) {

        return userRepository
                .findByEmail(emailLower)
                .filter(u -> "USER".equalsIgnoreCase(u.getRole()))
                .orElse(null);
    }

    private String normalizeCategory(String raw) {

        String c = raw == null ? "" : raw.toLowerCase(Locale.ROOT);

        if (c.contains("authentic") || c.contains("provenance")) {
            return "Authenticity & Provenance";
        }
        if (c.contains("return") || c.contains("refund") || c.contains("exchange")) {
            return "Returns & Exchanges";
        }
        if (c.contains("warrant") || c.contains("servic")) {
            return "Warranty & Servicing";
        }
        if (c.contains("bespoke") || c.contains("custom")) {
            return "Bespoke & Custom Orders";
        }
        if (c.contains("order") || c.contains("track") || c.contains("deliver")) {
            return "Order Tracking & Delivery";
        }
        return "General Enquiry";
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }
}