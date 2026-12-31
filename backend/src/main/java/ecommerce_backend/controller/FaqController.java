package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.FaqResponse;
import ecommerce_backend.service.FaqService;

@RestController
@RequestMapping("/api/faqs")
public class FaqController {

    private final FaqService faqService;

    public FaqController(FaqService faqService) {
        this.faqService = faqService;
    }

    // =========================================================
    // GET FAQS (public) - optional ?category=
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getFaqs(
            @RequestParam(required = false) String category) {

        List<FaqResponse> faqs = faqService.getFaqs(category);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "FAQs retrieved successfully",
                        faqs,
                        null
                )
        );
    }
}