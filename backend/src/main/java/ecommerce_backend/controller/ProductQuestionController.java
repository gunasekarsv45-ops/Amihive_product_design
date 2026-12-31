package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProductQuestionDtos.AskRequest;
import ecommerce_backend.dto.ProductQuestionDtos.MyQuestion;
import ecommerce_backend.dto.ProductQuestionDtos.PageResult;
import ecommerce_backend.dto.ProductQuestionDtos.PublicQuestion;
import ecommerce_backend.service.ProductQuestionService;

/**
 * Customer side of Product Q&A.
 *
 * Kept under /api/questions (not /api/products) because every non-GET call
 * under /api/products/** is admin only in SecurityConfig.
 */
@RestController
@RequestMapping("/api/questions")
public class ProductQuestionController {

    private final ProductQuestionService questionService;

    public ProductQuestionController(ProductQuestionService questionService) {
        this.questionService = questionService;
    }

    // GET /api/questions/products/{productId}?page=0&size=10   (public)
    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<PageResult<PublicQuestion>>> list(
            @PathVariable Long productId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Questions fetched successfully",
                questionService.listForProduct(productId, page, size),
                null));
    }

    // POST /api/questions/products/{productId}   { "question": "..." }
    @PostMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<MyQuestion>> ask(
            @PathVariable Long productId,
            @RequestBody AskRequest body,
            @AuthenticationPrincipal String email) {

        MyQuestion saved = questionService.ask(email, productId, body);

        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse<>(
                true,
                "Your question has been submitted. We will answer it soon.",
                saved,
                null));
    }

    // GET /api/questions/my
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<MyQuestion>>> myQuestions(
            @AuthenticationPrincipal String email) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Your questions fetched successfully",
                questionService.myQuestions(email),
                null));
    }
}