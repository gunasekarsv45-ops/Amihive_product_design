package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.PublicSupportTicketRequest;
import ecommerce_backend.dto.PublicSupportTicketResponse;
import ecommerce_backend.service.PublicSupportTicketService;

@RestController
@RequestMapping({
        "/api/support/tickets",
        "/api/support/inquiries",
        "/api/contact"
})
public class PublicSupportController {

    private final PublicSupportTicketService publicSupportTicketService;

    public PublicSupportController(
            PublicSupportTicketService publicSupportTicketService) {

        this.publicSupportTicketService = publicSupportTicketService;
    }

    // =========================================================
    // CREATE TICKET (Help page contact form)
    // Public: works for guests and logged-in customers
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createTicket(
            @RequestBody PublicSupportTicketRequest request,
            Authentication authentication) {

        try {

            PublicSupportTicketResponse created =
                    publicSupportTicketService
                            .createTicket(request, authentication);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Your request has been submitted successfully",
                            created,
                            null
                    )
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(
                            false,
                            ex.getMessage(),
                            null,
                            "BAD_REQUEST"
                    )
            );
        }
    }
}