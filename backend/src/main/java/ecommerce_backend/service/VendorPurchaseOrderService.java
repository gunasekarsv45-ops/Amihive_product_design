package ecommerce_backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.BillDtos.BillResponse;
import ecommerce_backend.dto.VendorPoDtos.CreateRequest;
import ecommerce_backend.dto.VendorPoDtos.ItemRequest;
import ecommerce_backend.dto.VendorPoDtos.PoResponse;
import ecommerce_backend.dto.VendorPoDtos.ReceiveLine;
import ecommerce_backend.dto.VendorPoDtos.ReceiveRequest;
import ecommerce_backend.dto.VendorPoDtos.ReceiveResponse;
import ecommerce_backend.entity.Bill;
import ecommerce_backend.entity.BillItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.StockMovement;
import ecommerce_backend.entity.Vendor;
import ecommerce_backend.entity.VendorPurchaseOrder;
import ecommerce_backend.entity.VendorPurchaseOrderItem;
import ecommerce_backend.repository.BillRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.StockMovementRepository;
import ecommerce_backend.repository.VendorPurchaseOrderRepository;
import ecommerce_backend.repository.VendorRepository;
import jakarta.persistence.criteria.Predicate;

@Service
@Transactional
public class VendorPurchaseOrderService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final VendorPurchaseOrderRepository poRepository;
    private final VendorRepository vendorRepository;
    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final BillRepository billRepository;
    private final EmailService emailService;

    public VendorPurchaseOrderService(
            VendorPurchaseOrderRepository poRepository,
            VendorRepository vendorRepository,
            ProductRepository productRepository,
            StockMovementRepository stockMovementRepository,
            BillRepository billRepository,
            EmailService emailService) {

        this.poRepository = poRepository;
        this.vendorRepository = vendorRepository;
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.billRepository = billRepository;
        this.emailService = emailService;
    }

    // =========================================================
    // CREATE (status DRAFT, nothing mailed, stock untouched)
    // No price is stored here. The vendor's unit price, the MRP and the
    // selling price are all entered when the goods are received.
    // =========================================================

    public PoResponse create(CreateRequest req) {

        if (req == null || req.vendorId() == null) {
            throw bad("vendorId is required");
        }
        if (req.items() == null || req.items().isEmpty()) {
            throw bad("At least one item is required");
        }

        Vendor vendor = vendorRepository.findById(req.vendorId())
                .orElseThrow(() -> notFound("Vendor not found"));

        if (vendor.getStatus() != Vendor.Status.ACTIVE) {
            throw bad("Vendor is INACTIVE. Purchase orders can only be created for ACTIVE vendors.");
        }

        if (req.expectedDate() != null && req.expectedDate().isBefore(LocalDate.now())) {
            throw bad("expectedDate cannot be in the past");
        }

        BigDecimal tax = req.taxPercent() == null ? BigDecimal.ZERO : req.taxPercent();

        if (tax.signum() < 0 || tax.compareTo(HUNDRED) > 0) {
            throw bad("taxPercent must be between 0 and 100");
        }

        VendorPurchaseOrder po = new VendorPurchaseOrder();
        po.setVendor(vendor);
        po.setOrderDate(LocalDate.now());
        po.setExpectedDate(req.expectedDate());
        po.setTaxPercent(tax);
        po.setNotes(req.notes() == null || req.notes().isBlank() ? null : req.notes().trim());

        Set<Long> seen = new HashSet<>();

        for (ItemRequest line : req.items()) {

            if (line == null || line.productId() == null) {
                throw bad("Every item needs a productId");
            }
            if (!seen.add(line.productId())) {
                throw bad("Product " + line.productId() + " is listed more than once");
            }
            if (line.orderedQty() == null || line.orderedQty() <= 0) {
                throw bad("orderedQty must be greater than 0 (product " + line.productId() + ")");
            }

            Product product = productRepository.findById(line.productId())
                    .orElseThrow(() -> notFound("Product " + line.productId() + " not found"));

            if (Boolean.TRUE.equals(product.getArchived())) {
                throw bad("Product " + product.getName() + " is archived");
            }

            VendorPurchaseOrderItem item = new VendorPurchaseOrderItem();
            item.setProduct(product);
            item.setOrderedQty(line.orderedQty());
            item.setReceivedQty(0);
            item.setReturnedQty(0);
            item.setUnitPrice(null); // entered at receiving time
            po.addItem(item);
        }

        // Amount is unknown until goods are received and priced.
        po.setTotalAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));

        po = poRepository.save(po);
        po.setPoNumber(String.format("PO-%04d", po.getId()));

        return PoResponse.from(poRepository.save(po));
    }

    // =========================================================
    // LIST / GET
    // =========================================================

    @Transactional(readOnly = true)
    public List<PoResponse> list(Long vendorId, String status) {

        VendorPurchaseOrder.Status st = null;

        if (status != null && !status.isBlank()) {
            try {
                st = VendorPurchaseOrder.Status.valueOf(status.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException e) {
                throw bad("Invalid status. Use DRAFT, SENT, PARTIALLY_RECEIVED, RECEIVED or CANCELLED.");
            }
        }

        final VendorPurchaseOrder.Status statusFilter = st;

        Specification<VendorPurchaseOrder> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();

            if (vendorId != null) {
                ps.add(cb.equal(root.get("vendor").get("id"), vendorId));
            }
            if (statusFilter != null) {
                ps.add(cb.equal(root.get("status"), statusFilter));
            }

            return cb.and(ps.toArray(new Predicate[0]));
        };

        return poRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "id"))
                .stream().map(PoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PoResponse get(Long id) {
        return PoResponse.from(poRepository.findById(id)
                .orElseThrow(() -> notFound("Purchase order not found")));
    }

    // =========================================================
    // SEND MAIL (DRAFT -> SENT; can be re-sent while still open)
    // =========================================================

    public PoResponse sendMail(Long id) {

        VendorPurchaseOrder po = poRepository.findByIdForUpdate(id)
                .orElseThrow(() -> notFound("Purchase order not found"));

        VendorPurchaseOrder.Status s = po.getStatus();

        if (s != VendorPurchaseOrder.Status.DRAFT
                && s != VendorPurchaseOrder.Status.SENT
                && s != VendorPurchaseOrder.Status.PARTIALLY_RECEIVED) {
            throw bad("Cannot mail a purchase order in status " + s);
        }

        String to = po.getVendor().getEmail();

        if (to == null || to.isBlank()) {
            throw bad("Vendor has no email address");
        }

        // Throws (502/503) if the mail fails -> transaction rolls back, nothing changes.
        emailService.sendPurchaseOrderEmail(to, po);

        // First mail: this stock is now "incoming" on each product.
        if (s == VendorPurchaseOrder.Status.DRAFT) {

            for (VendorPurchaseOrderItem item : po.getItems()) {

                Product product = lockProduct(item.getProduct().getId());
                product.setIncoming(nz(product.getIncoming()) + item.getOrderedQty());
                product.setUpdatedAt(LocalDateTime.now());
                productRepository.save(product);
            }

            po.setStatus(VendorPurchaseOrder.Status.SENT);
        }

        po.setMailSent(true);
        po.setMailSentAt(LocalDateTime.now());

        return PoResponse.from(poRepository.save(po));
    }

    // =========================================================
    // RECEIVE
    //  - the admin enters, per line: unit price (vendor's price), MRP,
    //    selling price
    //  - stock + only for ACCEPTED units (received - defective)
    //  - product MRP and selling price are updated from the entered values
    //  - bill only for ACCEPTED units, at the entered unit price
    //  - defective units are recorded as returned to the vendor
    // =========================================================

    public ReceiveResponse receive(Long id, ReceiveRequest req) {

        VendorPurchaseOrder po = poRepository.findByIdForUpdate(id)
                .orElseThrow(() -> notFound("Purchase order not found"));

        VendorPurchaseOrder.Status s = po.getStatus();

        if (s == VendorPurchaseOrder.Status.DRAFT) {
            throw bad("Send the purchase order to the vendor before receiving stock");
        }
        if (s != VendorPurchaseOrder.Status.SENT
                && s != VendorPurchaseOrder.Status.PARTIALLY_RECEIVED) {
            throw bad("Cannot receive stock against a purchase order in status " + s);
        }

        if (req == null || req.items() == null || req.items().isEmpty()) {
            throw bad("items is required: [{\"itemId\":..,\"receivedQty\":..,\"defectiveQty\":..,"
                    + "\"unitPrice\":..,\"mrp\":..,\"sellingPrice\":..}]");
        }

        // ---- index the PO lines by item id and by product id ----

        Map<Long, VendorPurchaseOrderItem> itemById = new HashMap<>();
        Map<Long, VendorPurchaseOrderItem> itemByProductId = new HashMap<>();

        for (VendorPurchaseOrderItem i : po.getItems()) {
            itemById.put(i.getId(), i);
            itemByProductId.put(i.getProduct().getId(), i);
        }

        // ---- validate every line before touching anything ----
        // A line may identify the PO line by itemId, or by productId (itemId wins).
        // qtyByItem value = { delivered, defective }

        Map<Long, int[]> qtyByItem = new HashMap<>();
        Map<Long, ReceiveLine> lineByItem = new HashMap<>();

        for (ReceiveLine l : req.items()) {

            if (l == null
                    || (l.itemId() == null && l.productId() == null)
                    || l.receivedQty() == null || l.receivedQty() <= 0) {
                throw bad("Each line needs itemId (or productId) and receivedQty greater than 0");
            }

            int defective = l.defectiveQty() == null ? 0 : l.defectiveQty();

            if (defective < 0 || defective > l.receivedQty()) {
                throw bad("defectiveQty must be between 0 and receivedQty (" + l.receivedQty() + ")");
            }

            VendorPurchaseOrderItem target;

            if (l.itemId() != null) {

                target = itemById.get(l.itemId());

                if (target == null) {
                    throw bad("Item " + l.itemId() + " does not belong to " + po.getPoNumber());
                }

            } else {

                target = itemByProductId.get(l.productId());

                if (target == null) {
                    throw bad("Product " + l.productId() + " is not on " + po.getPoNumber());
                }
            }

            String productName = target.getProduct().getName();

            // vendor's unit price is always required (it drives the bill)
            if (l.unitPrice() == null || l.unitPrice().signum() <= 0) {
                throw bad("unitPrice (vendor price) must be greater than 0 for " + productName);
            }

            // MRP and selling price are required when good units are accepted
            boolean hasAccepted = l.receivedQty() - defective > 0;

            if (hasAccepted) {

                if (l.mrp() == null || l.mrp().signum() <= 0) {
                    throw bad("mrp must be greater than 0 for " + productName);
                }
                if (l.sellingPrice() == null || l.sellingPrice().signum() <= 0) {
                    throw bad("sellingPrice must be greater than 0 for " + productName);
                }
                if (l.sellingPrice().compareTo(l.mrp()) > 0) {
                    throw bad("sellingPrice cannot be greater than mrp for " + productName);
                }
            }

            if (qtyByItem.put(target.getId(), new int[] { l.receivedQty(), defective }) != null) {
                throw bad("Item " + target.getId() + " is listed more than once");
            }

            lineByItem.put(target.getId(), l);
        }

        for (Map.Entry<Long, int[]> e : qtyByItem.entrySet()) {

            VendorPurchaseOrderItem item = itemById.get(e.getKey());

            if (e.getValue()[0] > item.getPendingQty()) {
                throw bad("receivedQty (" + e.getValue()[0] + ") cannot exceed pendingQty ("
                        + item.getPendingQty() + ") for item " + e.getKey());
            }
        }

        // ---- apply: stock, prices, movements, bill lines ----
        // Lines are processed in product-id order so product row locks are
        // always taken in the same order (avoids deadlocks between two POs).

        List<VendorPurchaseOrderItem> lines = po.getItems().stream()
                .filter(i -> qtyByItem.containsKey(i.getId()))
                .sorted(Comparator.comparing(i -> i.getProduct().getId()))
                .toList();

        Vendor vendor = po.getVendor();
        Vendor.PaymentTerms terms = vendor.getPaymentTerms() == null
                ? Vendor.PaymentTerms.IMMEDIATE : vendor.getPaymentTerms();

        Bill bill = new Bill();
        bill.setPurchaseOrder(po);
        bill.setVendor(vendor);
        bill.setBillDate(LocalDate.now());
        bill.setDueDate(bill.getBillDate().plusDays(terms.getDays()));
        bill.setTaxPercent(po.getTaxPercent() == null ? BigDecimal.ZERO : po.getTaxPercent());

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal returnTotal = BigDecimal.ZERO;

        for (VendorPurchaseOrderItem item : lines) {

            int[] q = qtyByItem.get(item.getId());
            ReceiveLine line = lineByItem.get(item.getId());

            int delivered = q[0];
            int defective = q[1];
            int accepted = delivered - defective;

            BigDecimal unitPrice = line.unitPrice().setScale(2, RoundingMode.HALF_UP);

            item.setReceivedQty(item.getReceivedQty() + delivered);
            item.setReturnedQty(item.getReturnedQty() + defective);
            item.setUnitPrice(unitPrice); // latest vendor price for this line

            Product product = lockProduct(item.getProduct().getId());

            if (accepted > 0) {

                product.setStock(nz(product.getStock()) + accepted);
                product.setIncoming(Math.max(0, nz(product.getIncoming()) - accepted));

                // MRP and selling price entered by the admin at receiving time
                product.setMrp(line.mrp().setScale(2, RoundingMode.HALF_UP).doubleValue());
                product.setPrice(line.sellingPrice().setScale(2, RoundingMode.HALF_UP).doubleValue());

                product.setUpdatedAt(LocalDateTime.now());
                productRepository.save(product);

                String note = "Received against " + po.getPoNumber()
                        + (defective > 0 ? " (" + defective + " defective returned to vendor)" : "");

                stockMovementRepository.save(new StockMovement(
                        product, accepted, "New Stock", note));
            }

            BigDecimal lineTotal = unitPrice
                    .multiply(BigDecimal.valueOf(accepted))
                    .setScale(2, RoundingMode.HALF_UP);

            BigDecimal returnLine = unitPrice
                    .multiply(BigDecimal.valueOf(defective))
                    .setScale(2, RoundingMode.HALF_UP);

            BillItem bi = new BillItem();
            bi.setProduct(product);
            bi.setReceivedQty(delivered);
            bi.setDefectiveQty(defective);
            bi.setUnitPrice(unitPrice);
            bi.setLineTotal(lineTotal);
            bill.addItem(bi);

            subtotal = subtotal.add(lineTotal);
            returnTotal = returnTotal.add(returnLine);
        }

        BigDecimal taxAmount = subtotal.multiply(bill.getTaxPercent())
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);

        bill.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        bill.setTaxAmount(taxAmount);
        bill.setTotalAmount(bill.getSubtotal().add(taxAmount));
        bill.setReturnAmount(returnTotal.setScale(2, RoundingMode.HALF_UP));

        // Nothing to pay when every delivered unit was defective.
        if (bill.getTotalAmount().signum() == 0) {
            bill.setPaymentStatus(Bill.PaymentStatus.PAID);
        }

        bill = billRepository.save(bill);
        bill.setBillNumber(String.format("BILL-%04d", bill.getId()));
        bill = billRepository.save(bill);

        // ---- PO total = everything billed so far (before tax) ----

        BigDecimal previousTotal = po.getTotalAmount() == null ? BigDecimal.ZERO : po.getTotalAmount();
        po.setTotalAmount(previousTotal.add(bill.getSubtotal()).setScale(2, RoundingMode.HALF_UP));

        // ---- PO status ----

        boolean allDone = po.getItems().stream().allMatch(i -> i.getPendingQty() == 0);

        po.setStatus(allDone
                ? VendorPurchaseOrder.Status.RECEIVED
                : VendorPurchaseOrder.Status.PARTIALLY_RECEIVED);

        po = poRepository.save(po);

        return new ReceiveResponse(PoResponse.from(po), BillResponse.from(bill));
    }

    // =========================================================
    // CANCEL (releases the "incoming" quantity; bills stay)
    // =========================================================

    public PoResponse cancel(Long id) {

        VendorPurchaseOrder po = poRepository.findByIdForUpdate(id)
                .orElseThrow(() -> notFound("Purchase order not found"));

        VendorPurchaseOrder.Status s = po.getStatus();

        if (s == VendorPurchaseOrder.Status.RECEIVED
                || s == VendorPurchaseOrder.Status.CANCELLED) {
            throw bad("Cannot cancel a purchase order in status " + s);
        }

        if (s == VendorPurchaseOrder.Status.SENT
                || s == VendorPurchaseOrder.Status.PARTIALLY_RECEIVED) {

            for (VendorPurchaseOrderItem item : po.getItems()) {

                if (item.getPendingQty() <= 0) continue;

                Product product = lockProduct(item.getProduct().getId());
                product.setIncoming(Math.max(0, nz(product.getIncoming()) - item.getPendingQty()));
                product.setUpdatedAt(LocalDateTime.now());
                productRepository.save(product);
            }
        }

        po.setStatus(VendorPurchaseOrder.Status.CANCELLED);

        return PoResponse.from(poRepository.save(po));
    }

    // =========================================================
    // helpers
    // =========================================================

    private Product lockProduct(Long productId) {
        return productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> notFound("Product " + productId + " not found"));
    }

    private static int nz(Integer v) {
        return v == null ? 0 : v;
    }

    private static ResponseStatusException bad(String m) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, m);
    }

    private static ResponseStatusException notFound(String m) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, m);
    }
}