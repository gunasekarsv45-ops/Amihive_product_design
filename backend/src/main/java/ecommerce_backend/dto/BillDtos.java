package ecommerce_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import ecommerce_backend.entity.Bill;
import ecommerce_backend.entity.BillItem;

public final class BillDtos {

    private BillDtos() {}

    public record PaymentStatusRequest(Bill.PaymentStatus paymentStatus) {
    }

    public record BillItemResponse(
            Long productId,
            String productName,
            String sku,
            Integer receivedQty,     // delivered (good + defective)
            Integer defectiveQty,    // returned to vendor, not billed
            Integer billedQty,       // receivedQty - defectiveQty
            BigDecimal unitPrice,
            BigDecimal lineTotal,    // unitPrice x billedQty
            BigDecimal returnAmount) { // unitPrice x defectiveQty

        public static BillItemResponse from(BillItem i) {
            BigDecimal returnAmount = i.getUnitPrice()
                    .multiply(BigDecimal.valueOf(i.getDefectiveQty()))
                    .setScale(2, java.math.RoundingMode.HALF_UP);

            return new BillItemResponse(
                    i.getProduct().getId(), i.getProduct().getName(), i.getProduct().getSku(),
                    i.getReceivedQty(), i.getDefectiveQty(), i.getBilledQty(),
                    i.getUnitPrice(), i.getLineTotal(), returnAmount);
        }
    }

    public record BillResponse(
            Long id,
            String billNumber,
            Long purchaseOrderId,
            String poNumber,
            Long vendorId,
            String vendorName,
            LocalDate billDate,
            LocalDate dueDate,
            BigDecimal subtotal,
            BigDecimal taxPercent,
            BigDecimal taxAmount,
            BigDecimal totalAmount,
            BigDecimal returnAmount,
            Bill.PaymentStatus paymentStatus,
            Boolean mailSent,
            LocalDateTime mailSentAt,
            List<BillItemResponse> items,
            LocalDateTime createdAt) {

        public static BillResponse from(Bill b) {
            return new BillResponse(
                    b.getId(), b.getBillNumber(),
                    b.getPurchaseOrder().getId(), b.getPurchaseOrder().getPoNumber(),
                    b.getVendor().getId(), b.getVendor().getName(),
                    b.getBillDate(), b.getDueDate(),
                    b.getSubtotal(), b.getTaxPercent(), b.getTaxAmount(), b.getTotalAmount(),
                    b.getReturnAmount(),
                    b.getPaymentStatus(),
                    b.getMailSent(), b.getMailSentAt(),
                    b.getItems().stream().map(BillItemResponse::from).toList(),
                    b.getCreatedAt());
        }
    }
}