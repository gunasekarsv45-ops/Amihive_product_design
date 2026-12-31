package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.PayoutRequest;
import ecommerce_backend.dto.PayoutResponse;
import ecommerce_backend.entity.Payout;
import ecommerce_backend.repository.PayoutRepository;

@Service
public class PayoutService {

    private final PayoutRepository payoutRepository;

    private static final List<String> VALID_STATUSES =
            List.of("PENDING", "PROCESSING", "COMPLETED", "FAILED");

    public PayoutService(PayoutRepository payoutRepository) {
        this.payoutRepository = payoutRepository;
    }

    // Create a new payout record
    public PayoutResponse createPayout(PayoutRequest request) {

        validateStatus(request.getStatus());
        validateAmount(request.getAmount());

        Payout payout = new Payout(
                request.getOrderId(),
                request.getRecipientName(),
                request.getAmount(),
                request.getPayoutDate() != null ? request.getPayoutDate() : LocalDateTime.now(),
                request.getStatus() != null ? request.getStatus().toUpperCase() : "PENDING",
                request.getNotes()
        );

        Payout saved = payoutRepository.save(payout);
        return mapToResponse(saved);
    }

    // Get all payouts
    public List<PayoutResponse> getAllPayouts() {
        return payoutRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Get single payout by id
    public Optional<PayoutResponse> getPayoutById(Long id) {
        return payoutRepository.findById(id)
                .map(this::mapToResponse);
    }

    // Get payouts filtered by status
    public List<PayoutResponse> getPayoutsByStatus(String status) {

        String targetStatus = status.trim().toUpperCase();
        validateStatus(targetStatus);

        return payoutRepository.findByStatus(targetStatus)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Get payouts linked to a specific order
    public List<PayoutResponse> getPayoutsByOrderId(Long orderId) {
        return payoutRepository.findByOrderId(orderId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Update payout status only
    public Optional<PayoutResponse> updatePayoutStatus(Long id, String status) {

        String newStatus = status.trim().toUpperCase();
        validateStatus(newStatus);

        return payoutRepository.findById(id)
                .map(payout -> {
                    payout.setStatus(newStatus);
                    Payout updated = payoutRepository.save(payout);
                    return mapToResponse(updated);
                });
    }

    // Update full payout details
    public Optional<PayoutResponse> updatePayout(Long id, PayoutRequest request) {

        return payoutRepository.findById(id)
                .map(payout -> {

                    if (request.getOrderId() != null) {
                        payout.setOrderId(request.getOrderId());
                    }
                    if (request.getRecipientName() != null) {
                        payout.setRecipientName(request.getRecipientName());
                    }
                    if (request.getAmount() != null) {
                        validateAmount(request.getAmount());
                        payout.setAmount(request.getAmount());
                    }
                    if (request.getPayoutDate() != null) {
                        payout.setPayoutDate(request.getPayoutDate());
                    }
                    if (request.getStatus() != null) {
                        String newStatus = request.getStatus().trim().toUpperCase();
                        validateStatus(newStatus);
                        payout.setStatus(newStatus);
                    }
                    if (request.getNotes() != null) {
                        payout.setNotes(request.getNotes());
                    }

                    Payout updated = payoutRepository.save(payout);
                    return mapToResponse(updated);
                });
    }

    // Delete a payout
    public boolean deletePayout(Long id) {
        if (payoutRepository.existsById(id)) {
            payoutRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // ───────────── VALIDATION HELPERS ─────────────

    private void validateStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new RuntimeException("Status is required");
        }
        if (!VALID_STATUSES.contains(status.trim().toUpperCase())) {
            throw new RuntimeException(
                    "Invalid status: " + status + ". Must be one of " + VALID_STATUSES);
        }
    }

    private void validateAmount(Double amount) {
        if (amount == null || amount <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }
    }

    // ───────────── PRIVATE HELPER: converts Payout entity -> PayoutResponse DTO ─────────────
    private PayoutResponse mapToResponse(Payout payout) {
        return new PayoutResponse(
                payout.getId(),
                payout.getOrderId(),
                payout.getRecipientName(),
                payout.getAmount(),
                payout.getPayoutDate(),
                payout.getStatus(),
                payout.getNotes()
        );
    }
}