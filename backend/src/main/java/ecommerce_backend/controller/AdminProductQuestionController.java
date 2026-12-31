package ecommerce_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProductQuestionDtos.AdminKpis;
import ecommerce_backend.dto.ProductQuestionDtos.AdminQuestion;
import ecommerce_backend.dto.ProductQuestionDtos.AnswerRequest;
import ecommerce_backend.dto.ProductQuestionDtos.PageResult;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.ProductQuestionService;

/**
 * Admin side of Product Q&A.
 * /api/admin/** already requires ADMIN or STAFF in SecurityConfig;
 * the access check below follows the same pattern as ReviewController.
 */
@RestController
@RequestMapping("/api/admin/questions")
public class AdminProductQuestionController {

    private final ProductQuestionService questionService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminProductQuestionController(
            ProductQuestionService questionService,
            AdminAuthorizationService adminAuthorizationService) {

        this.questionService = questionService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // GET /api/admin/questions?status=PENDING|ANSWERED|ALL&productId=1&page=0&size=10
    @GetMapping
    public ResponseEntity<ApiResponse<PageResult<AdminQuestion>>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            Authentication authentication) {

        requireAdmin(authentication);

        return ok("Questions fetched successfully",
                questionService.adminList(status, productId, page, size));
    }

    // GET /api/admin/questions/kpis
    @GetMapping("/kpis")
    public ResponseEntity<ApiResponse<AdminKpis>> kpis(
            Authentication authentication) {

        requireAdmin(authentication);

        return ok("Question summary fetched successfully",
                questionService.adminKpis());
    }

    // PUT /api/admin/questions/{id}/answer   { "answer": "..." }  (also edits an answer)
    @PutMapping("/{id}/answer")
    public ResponseEntity<ApiResponse<AdminQuestion>> answer(
            @PathVariable Long id,
            @RequestBody AnswerRequest body,
            Authentication authentication) {

        requireAdmin(authentication);

        return ok("Answer saved successfully",
                questionService.answer(id, authentication.getName(), body));
    }

    // DELETE /api/admin/questions/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> delete(
            @PathVariable Long id,
            Authentication authentication) {

        requireAdmin(authentication);

        questionService.delete(id);

        return ok("Question deleted successfully", null);
    }

    private void requireAdmin(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || !adminAuthorizationService.isAdmin(authentication)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private <T> ResponseEntity<ApiResponse<T>> ok(String message, T data) {
        return ResponseEntity.ok(new ApiResponse<>(true, message, data, null));
    }
}