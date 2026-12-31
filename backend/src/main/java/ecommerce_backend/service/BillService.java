package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.BillDtos.BillResponse;
import ecommerce_backend.dto.BillDtos.PaymentStatusRequest;
import ecommerce_backend.entity.Bill;
import ecommerce_backend.repository.BillRepository;
import jakarta.persistence.criteria.Predicate;

@Service
@Transactional
public class BillService {

    private final BillRepository billRepository;
    private final EmailService emailService;

    public BillService(
            BillRepository billRepository,
            EmailService emailService) {

        this.billRepository = billRepository;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<BillResponse> list(Long vendorId, Long purchaseOrderId, String paymentStatus) {

        Bill.PaymentStatus ps = null;

        if (paymentStatus != null && !paymentStatus.isBlank()) {
            try {
                ps = Bill.PaymentStatus.valueOf(paymentStatus.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid paymentStatus. Use UNPAID or PAID.");
            }
        }

        final Bill.PaymentStatus statusFilter = ps;

        Specification<Bill> spec = (root, query, cb) -> {
            List<Predicate> list = new ArrayList<>();

            if (vendorId != null) {
                list.add(cb.equal(root.get("vendor").get("id"), vendorId));
            }
            if (purchaseOrderId != null) {
                list.add(cb.equal(root.get("purchaseOrder").get("id"), purchaseOrderId));
            }
            if (statusFilter != null) {
                list.add(cb.equal(root.get("paymentStatus"), statusFilter));
            }

            return cb.and(list.toArray(new Predicate[0]));
        };

        return billRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "id"))
                .stream().map(BillResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BillResponse get(Long id) {
        return BillResponse.from(find(id));
    }

    public BillResponse updatePaymentStatus(Long id, PaymentStatusRequest req) {

        if (req == null || req.paymentStatus() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "paymentStatus is required (UNPAID or PAID)");
        }

        Bill bill = find(id);
        bill.setPaymentStatus(req.paymentStatus());

        return BillResponse.from(billRepository.save(bill));
    }

    /*
     * Mails the bill to the vendor. When defective units were returned,
     * the mail also lists the returned items.
     * Throws (502/503) if the mail fails, so mailSent is only set on success.
     */
    public BillResponse sendMail(Long id) {

        Bill bill = find(id);

        String to = bill.getVendor().getEmail();

        if (to == null || to.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Vendor has no email address");
        }

        emailService.sendBillEmail(to, bill);

        bill.setMailSent(true);
        bill.setMailSentAt(LocalDateTime.now());

        return BillResponse.from(billRepository.save(bill));
    }

    private Bill find(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bill not found"));
    }
}