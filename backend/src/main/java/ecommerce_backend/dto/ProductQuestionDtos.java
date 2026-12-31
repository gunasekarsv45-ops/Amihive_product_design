package ecommerce_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ProductQuestionDtos {

    private ProductQuestionDtos() {
    }

    // ---------------- requests ----------------

    public record AskRequest(String question) {
    }

    public record AnswerRequest(String answer) {
    }

    // ---------------- customer responses ----------------

    // Product page list (public): no email, first name only
    public record PublicQuestion(
            Long id,
            String askedBy,
            String question,
            String answer,
            LocalDateTime createdAt,
            LocalDateTime answeredAt) {
    }

    // "My questions" (logged-in customer)
    public record MyQuestion(
            Long id,
            Long productId,
            String productName,
            String productImage,
            String question,
            String answer,
            String status,
            LocalDateTime createdAt,
            LocalDateTime answeredAt) {
    }

    // ---------------- admin responses ----------------

    public record AdminQuestion(
            Long id,
            Long productId,
            String productName,
            String productImage,
            String sku,
            Long userId,
            String askedBy,
            String askedByEmail,
            String question,
            String answer,
            String answeredBy,
            String status,
            LocalDateTime createdAt,
            LocalDateTime answeredAt) {
    }

    public record AdminKpis(
            long total,
            long pending,
            long answered) {
    }

    // ---------------- paging ----------------

    public record PageResult<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean last) {
    }
}