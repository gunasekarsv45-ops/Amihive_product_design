package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.VendorDtos.StatusRequest;
import ecommerce_backend.dto.VendorDtos.VendorRequest;
import ecommerce_backend.dto.VendorDtos.VendorResponse;
import ecommerce_backend.entity.Vendor;
import ecommerce_backend.repository.VendorPurchaseOrderRepository;
import ecommerce_backend.repository.VendorRepository;
import jakarta.persistence.criteria.Predicate;

@Service
@Transactional
public class VendorService {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Pattern PHONE = Pattern.compile("^\\d{10}$");
    private static final Pattern GST = Pattern.compile("^[0-9A-Za-z]{15}$");

    private final VendorRepository vendorRepository;
    private final VendorPurchaseOrderRepository poRepository;

    public VendorService(VendorRepository vendorRepository,
                         VendorPurchaseOrderRepository poRepository) {
        this.vendorRepository = vendorRepository;
        this.poRepository = poRepository;
    }

    // ---------------- LIST ----------------

    @Transactional(readOnly = true)
    public Map<String, Object> list(String search, String status, int page, int size) {

        Vendor.Status st = null;

        if (status != null && !status.isBlank()) {
            try {
                st = Vendor.Status.valueOf(status.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException e) {
                throw bad("Invalid status. Use ACTIVE or INACTIVE.");
            }
        }

        final Vendor.Status statusFilter = st;
        final String term = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        Specification<Vendor> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();

            if (!term.isEmpty()) {
                String like = "%" + term + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("vendorCode")), like),
                        cb.like(cb.lower(root.get("email")), like),
                        cb.like(cb.lower(root.get("contactPerson")), like),
                        cb.like(root.get("phone"), like)));
            }

            if (statusFilter != null) {
                ps.add(cb.equal(root.get("status"), statusFilter));
            }

            return cb.and(ps.toArray(new Predicate[0]));
        };

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);

        Page<Vendor> result = vendorRepository.findAll(
                spec, PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id")));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("content", result.getContent().stream().map(VendorResponse::from).toList());
        out.put("page", result.getNumber());
        out.put("size", result.getSize());
        out.put("totalElements", result.getTotalElements());
        out.put("totalPages", result.getTotalPages());
        return out;
    }

    // ---------------- GET ONE ----------------

    @Transactional(readOnly = true)
    public VendorResponse get(Long id) {
        return VendorResponse.from(find(id));
    }

    // ---------------- CREATE ----------------

    public VendorResponse create(VendorRequest r) {

        validate(r);

        String name = r.name().trim();
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        String phone = r.phone().trim();

        if (vendorRepository.existsByNameIgnoreCase(name)) {
            throw conflict("A vendor with this name already exists");
        }
        if (vendorRepository.existsByEmailIgnoreCase(email)) {
            throw conflict("A vendor with this email already exists");
        }
        if (vendorRepository.existsByPhone(phone)) {
            throw conflict("A vendor with this phone number already exists");
        }

        Vendor v = new Vendor();
        apply(v, r);
        v.setStatus(r.status() == null ? Vendor.Status.ACTIVE : r.status());

        v = vendorRepository.save(v);
        v.setVendorCode(String.format("VND-%03d", v.getId()));

        return VendorResponse.from(vendorRepository.save(v));
    }

    // ---------------- UPDATE ----------------

    public VendorResponse update(Long id, VendorRequest r) {

        Vendor v = find(id);

        validate(r);

        String name = r.name().trim();
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        String phone = r.phone().trim();

        if (vendorRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw conflict("A vendor with this name already exists");
        }
        if (vendorRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw conflict("A vendor with this email already exists");
        }
        if (vendorRepository.existsByPhoneAndIdNot(phone, id)) {
            throw conflict("A vendor with this phone number already exists");
        }

        apply(v, r);

        if (r.status() != null) {
            v.setStatus(r.status());
        }

        return VendorResponse.from(vendorRepository.save(v));
    }

    // ---------------- STATUS ----------------

    public VendorResponse updateStatus(Long id, StatusRequest r) {

        if (r == null || r.status() == null) {
            throw bad("status is required (ACTIVE or INACTIVE)");
        }

        Vendor v = find(id);
        v.setStatus(r.status());

        return VendorResponse.from(vendorRepository.save(v));
    }

    // ---------------- DELETE ----------------

    public void delete(Long id) {

        Vendor v = find(id);

        if (poRepository.existsByVendorId(id)) {
            throw conflict("Vendor has purchase orders and cannot be deleted. Mark it INACTIVE instead.");
        }

        vendorRepository.delete(v);
    }

    // ---------------- helpers ----------------

    private Vendor find(Long id) {
        return vendorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendor not found"));
    }

    private void validate(VendorRequest r) {

        if (r == null) throw bad("Request body is required");

        if (isBlank(r.name())) throw bad("name is required");
        if (isBlank(r.contactPerson())) throw bad("contactPerson is required");
        if (isBlank(r.email())) throw bad("email is required");
        if (isBlank(r.phone())) throw bad("phone is required");

        if (!EMAIL.matcher(r.email().trim()).matches()) {
            throw bad("email is not a valid email address");
        }
        if (!PHONE.matcher(r.phone().trim()).matches()) {
            throw bad("phone must be exactly 10 digits");
        }
        if (!isBlank(r.gstNumber()) && !GST.matcher(r.gstNumber().trim()).matches()) {
            throw bad("gstNumber must be exactly 15 letters/digits");
        }
    }

    private void apply(Vendor v, VendorRequest r) {
        v.setName(r.name().trim());
        v.setContactPerson(r.contactPerson().trim());
        v.setEmail(r.email().trim().toLowerCase(Locale.ROOT));
        v.setPhone(r.phone().trim());
        v.setAddress(clean(r.address()));
        v.setCity(clean(r.city()));
        v.setState(clean(r.state()));
        v.setPincode(clean(r.pincode()));
        v.setGstNumber(isBlank(r.gstNumber()) ? null : r.gstNumber().trim().toUpperCase(Locale.ROOT));
        v.setPaymentTerms(r.paymentTerms() == null ? Vendor.PaymentTerms.IMMEDIATE : r.paymentTerms());
        v.setNotes(clean(r.notes()));
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String clean(String s) {
        return isBlank(s) ? null : s.trim();
    }

    private static ResponseStatusException bad(String m) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, m);
    }

    private static ResponseStatusException conflict(String m) {
        return new ResponseStatusException(HttpStatus.CONFLICT, m);
    }
}