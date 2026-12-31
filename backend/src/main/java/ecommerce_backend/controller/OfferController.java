package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.OfferResponse;
import ecommerce_backend.service.OfferService;

@RestController
@RequestMapping("/api/offers")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class OfferController {

    private final OfferService offerService;

    public OfferController(OfferService offerService) {
        this.offerService = offerService;
    }

    @GetMapping
    public ResponseEntity<List<OfferResponse>> getActiveOffers() {

        return ResponseEntity.ok(
                offerService.getActiveOffers()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<OfferResponse> getOfferById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                offerService.getOfferById(id)
        );
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<OfferResponse>> getOffersByProduct(
            @PathVariable Long productId
    ) {

        return ResponseEntity.ok(
                offerService.getOffersByProduct(productId)
        );
    }
}