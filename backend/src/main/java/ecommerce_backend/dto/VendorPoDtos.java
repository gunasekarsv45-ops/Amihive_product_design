package ecommerce_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import ecommerce_backend.dto.BillDtos.BillResponse;
import ecommerce_backend.entity.VendorPurchaseOrder;
import ecommerce_backend.entity.VendorPurchaseOrderItem;

public final class VendorPoDtos {

    private VendorPoDtos() {}

    // ---------- requests ----------

    /** No price here. The vendor's unit price is entered at receiving time. */
    public record ItemRequest(Long productId, Integer orderedQty) {
    }

    public record CreateRequest(
            Long vendorId,
            LocalDate expectedDate,
            BigDecimal taxPercent,   // optional, default 0
            String notes,
            List<ItemRequest> items) {
    }

    /**
     * One received line. Send EITHER itemId (id of the PO item line, from
     * GET /purchase-orders/{id}) OR productId (the product on that PO line).
     * If both are sent, itemId wins.
     *
     * receivedQty  = total units the vendor delivered (good + defective)
     * defectiveQty = how many of those are defective (optional, default 0).
     *                These are not billed, not added to stock, and are
     *                returned to the vendor.
     * unitPrice    = price the VENDOR charges per unit (required, > 0).
     *                Used for the bill.
     * mrp          = Maximum Retail Price, set by the admin (required when
     *                at least one good unit is accepted).
     * sellingPrice = price shown to customers on the store, set by the admin
     *                (required when at least one good unit is accepted,
     *                must not exceed mrp).
     */
    public record ReceiveLine(
            Long itemId,
            Long productId,
            Integer receivedQty,
            Integer defectiveQty,
            BigDecimal unitPrice,
            BigDecimal mrp,
            BigDecimal sellingPrice) {
    }

    public record ReceiveRequest(List<ReceiveLine> items) {
    }

    // ---------- responses ----------

    /** unitPrice is null until the line has been received at least once. */
    public record ItemResponse(
            Long id,
            Long productId,
            String productName,
            String sku,
            Integer orderedQty,
            Integer receivedQty,
            Integer returnedQty,
            Integer acceptedQty,
            Integer pendingQty,
            BigDecimal unitPrice) {

        public static ItemResponse from(VendorPurchaseOrderItem i) {
            return new ItemResponse(
                    i.getId(), i.getProduct().getId(), i.getProduct().getName(),
                    i.getProduct().getSku(), i.getOrderedQty(), i.getReceivedQty(),
                    i.getReturnedQty(), i.getAcceptedQty(),
                    i.getPendingQty(), i.getUnitPrice());
        }
    }

    /** totalAmount = sum of all bills generated so far (before tax). */
    public record PoResponse(
            Long id,
            String poNumber,
            Long vendorId,
            String vendorName,
            String vendorEmail,
            LocalDate orderDate,
            LocalDate expectedDate,
            VendorPurchaseOrder.Status status,
            Boolean mailSent,
            LocalDateTime mailSentAt,
            BigDecimal taxPercent,
            BigDecimal totalAmount,
            String notes,
            List<ItemResponse> items,
            LocalDateTime createdAt) {

        public static PoResponse from(VendorPurchaseOrder po) {
            return new PoResponse(
                    po.getId(), po.getPoNumber(),
                    po.getVendor().getId(), po.getVendor().getName(), po.getVendor().getEmail(),
                    po.getOrderDate(), po.getExpectedDate(), po.getStatus(),
                    po.getMailSent(), po.getMailSentAt(),
                    po.getTaxPercent(), po.getTotalAmount(), po.getNotes(),
                    po.getItems().stream().map(ItemResponse::from).toList(),
                    po.getCreatedAt());
        }
    }

    public record ReceiveResponse(PoResponse purchaseOrder, BillResponse bill) {
    }
}