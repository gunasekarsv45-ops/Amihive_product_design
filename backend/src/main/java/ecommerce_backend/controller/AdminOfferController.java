package ecommerce_backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.OfferRequest;
import ecommerce_backend.dto.OfferResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.OfferService;

@RestController
@RequestMapping("/api/admin/offers")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class AdminOfferController {

    private final OfferService offerService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminOfferController(
            OfferService offerService,
            AdminAuthorizationService adminAuthorizationService
    ) {
        this.offerService = offerService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // =========================================================
    // ADMIN CHECK
    // =========================================================

    private void checkAdmin(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new RuntimeException("Unauthorized");
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {
            throw new RuntimeException("Admin access required");
        }
    }

    // =========================================================
    // CREATE
    // POST /api/admin/offers
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createOffer(
            Authentication authentication,
            @RequestBody OfferRequest request
    ) {

        try {

            checkAdmin(authentication);

            OfferResponse response =
                    offerService.createOffer(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // GET ALL
    // GET /api/admin/offers
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getOffers(
            Authentication authentication
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.getAllOffers()
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // SEARCH
    // GET /api/admin/offers/search?keyword=MONSOON
    // =========================================================

    @GetMapping("/search")
    public ResponseEntity<?> searchOffers(
            Authentication authentication,
            @RequestParam String keyword
    ) {

        try {

            checkAdmin(authentication);

            if (keyword == null ||
                    keyword.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(Map.of(
                                "message",
                                "Keyword is required"
                        ));
            }

            return ResponseEntity.ok(
                    offerService.searchOffers(
                            keyword.trim()
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // GET BY STATUS
    // GET /api/admin/offers/status/ACTIVE
    // =========================================================

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getOffersByStatus(
            Authentication authentication,
            @PathVariable String status
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.getOffersByStatus(
                            status
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // GET BY ID
    // GET /api/admin/offers/{id}
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getOfferById(
            Authentication authentication,
            @PathVariable Long id
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.getOfferById(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // UPDATE
    // PUT /api/admin/offers/{id}
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOffer(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody OfferRequest request
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.updateOffer(id, request)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // DELETE
    // DELETE /api/admin/offers/{id}
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOffer(
            Authentication authentication,
            @PathVariable Long id
    ) {

        try {

            checkAdmin(authentication);

            offerService.deleteOffer(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Coupon deleted successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // PAUSE / RESUME
    // PUT /api/admin/offers/{id}/status?paused=true
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestParam boolean paused
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.updatePauseStatus(
                            id,
                            paused
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =========================================================
    // UPDATE HOME VALUE DEAL
    // PUT /api/admin/offers/value-deal
    // =========================================================

    @PutMapping("/value-deal")
    public ResponseEntity<?> updateHomeValueDeal(
            Authentication authentication,
            @RequestBody OfferRequest request
    ) {

        try {

            checkAdmin(authentication);

            return ResponseEntity.ok(
                    offerService.updateOrCreateValueDeal(request)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }
}