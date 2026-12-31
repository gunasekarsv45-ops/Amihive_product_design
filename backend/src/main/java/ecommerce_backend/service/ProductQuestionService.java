package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ProductQuestionDtos.AdminKpis;
import ecommerce_backend.dto.ProductQuestionDtos.AdminQuestion;
import ecommerce_backend.dto.ProductQuestionDtos.AnswerRequest;
import ecommerce_backend.dto.ProductQuestionDtos.AskRequest;
import ecommerce_backend.dto.ProductQuestionDtos.MyQuestion;
import ecommerce_backend.dto.ProductQuestionDtos.PageResult;
import ecommerce_backend.dto.ProductQuestionDtos.PublicQuestion;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductQuestion;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.ProductQuestionRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;

@Service
public class ProductQuestionService {

    private static final int MIN_QUESTION = 5;
    private static final int MAX_QUESTION = 500;
    private static final int MIN_ANSWER = 2;
    private static final int MAX_ANSWER = 2000;
    private static final int MAX_QUESTIONS_PER_DAY = 10;
    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 50;

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ProductQuestionService(
            ProductQuestionRepository questionRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CUSTOMER
    // =========================================================

    @Transactional
    public MyQuestion ask(String email, Long productId, AskRequest req) {

        User user = requireUser(email);

        String text = flatten(req == null ? null : req.question());

        if (text.length() < MIN_QUESTION) {
            throw bad("Question must be at least " + MIN_QUESTION + " characters");
        }
        if (text.length() > MAX_QUESTION) {
            throw bad("Question is too long (maximum " + MAX_QUESTION + " characters)");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));

        if (Boolean.TRUE.equals(product.getArchived())) {
            throw bad("Questions are closed for this product");
        }

        if (questionRepository.existsByUserIdAndProductIdAndQuestionIgnoreCase(
                user.getId(), productId, text)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "You have already asked this question");
        }

        long today = questionRepository.countByUserIdAndCreatedAtAfter(
                user.getId(), LocalDateTime.now().minusHours(24));

        if (today >= MAX_QUESTIONS_PER_DAY) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "You can ask up to " + MAX_QUESTIONS_PER_DAY + " questions per day");
        }

        ProductQuestion q = new ProductQuestion();
        q.setProduct(product);
        q.setUser(user);
        q.setQuestion(text);
        q.setStatus(ProductQuestion.PENDING);
        q.setCreatedAt(LocalDateTime.now());

        return toMy(questionRepository.save(q));
    }

    @Transactional(readOnly = true)
    public PageResult<PublicQuestion> listForProduct(
            Long productId, Integer page, Integer size) {

        if (!productRepository.existsById(productId)) {
            throw notFound("Product not found");
        }

        Page<ProductQuestion> result = questionRepository
                .findByProductIdAndStatusOrderByAnsweredAtDesc(
                        productId,
                        ProductQuestion.ANSWERED,
                        PageRequest.of(safePage(page), safeSize(size)));

        return toPage(result, this::toPublic);
    }

    @Transactional(readOnly = true)
    public List<MyQuestion> myQuestions(String email) {

        User user = requireUser(email);

        return questionRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toMy)
                .toList();
    }

    // =========================================================
    // ADMIN
    // =========================================================

    @Transactional(readOnly = true)
    public PageResult<AdminQuestion> adminList(
            String status, Long productId, Integer page, Integer size) {

        final String statusFilter = parseStatus(status);

        Specification<ProductQuestion> spec = (root, query, cb) -> {

            List<Predicate> ps = new ArrayList<>();

            if (statusFilter != null) {
                ps.add(cb.equal(root.get("status"), statusFilter));
            }
            if (productId != null) {
                ps.add(cb.equal(root.get("product").get("id"), productId));
            }

            return cb.and(ps.toArray(new Predicate[0]));
        };

        Page<ProductQuestion> result = questionRepository.findAll(
                spec,
                PageRequest.of(
                        safePage(page),
                        safeSize(size),
                        Sort.by(Sort.Direction.DESC, "createdAt")));

        return toPage(result, this::toAdmin);
    }

    @Transactional(readOnly = true)
    public AdminKpis adminKpis() {

        return new AdminKpis(
                questionRepository.count(),
                questionRepository.countByStatus(ProductQuestion.PENDING),
                questionRepository.countByStatus(ProductQuestion.ANSWERED));
    }

    @Transactional
    public AdminQuestion answer(Long id, String adminEmail, AnswerRequest req) {

        String text = req == null || req.answer() == null ? "" : req.answer().trim();

        if (text.length() < MIN_ANSWER) {
            throw bad("Answer must be at least " + MIN_ANSWER + " characters");
        }
        if (text.length() > MAX_ANSWER) {
            throw bad("Answer is too long (maximum " + MAX_ANSWER + " characters)");
        }

        ProductQuestion q = questionRepository.findById(id)
                .orElseThrow(() -> notFound("Question not found"));

        boolean firstAnswer = q.getAnsweredAt() == null;

        q.setAnswer(text);
        q.setAnsweredBy(adminName(adminEmail));
        q.setStatus(ProductQuestion.ANSWERED);
        q.setAnsweredAt(LocalDateTime.now());

        q = questionRepository.save(q);

        // Tell the customer only the first time (not on later edits).
        if (firstAnswer) {
            notificationService.createNotificationSafely(
                    q.getUser(),
                    "Your question was answered",
                    "Your question about " + q.getProduct().getName()
                            + " has been answered.",
                    "QUESTION_ANSWERED");
        }

        return toAdmin(q);
    }

    @Transactional
    public void delete(Long id) {

        ProductQuestion q = questionRepository.findById(id)
                .orElseThrow(() -> notFound("Question not found"));

        questionRepository.delete(q);
    }

    // =========================================================
    // MAPPERS
    // =========================================================

    private PublicQuestion toPublic(ProductQuestion q) {

        return new PublicQuestion(
                q.getId(),
                firstName(q.getUser()),
                q.getQuestion(),
                q.getAnswer(),
                q.getCreatedAt(),
                q.getAnsweredAt());
    }

    private MyQuestion toMy(ProductQuestion q) {

        Product p = q.getProduct();

        return new MyQuestion(
                q.getId(),
                p.getId(),
                p.getName(),
                p.getImageUrl(),
                q.getQuestion(),
                q.getAnswer(),
                q.getStatus(),
                q.getCreatedAt(),
                q.getAnsweredAt());
    }

    private AdminQuestion toAdmin(ProductQuestion q) {

        Product p = q.getProduct();
        User u = q.getUser();

        return new AdminQuestion(
                q.getId(),
                p.getId(),
                p.getName(),
                p.getImageUrl(),
                p.getSku(),
                u.getId(),
                u.getName(),
                u.getEmail(),
                q.getQuestion(),
                q.getAnswer(),
                q.getAnsweredBy(),
                q.getStatus(),
                q.getCreatedAt(),
                q.getAnsweredAt());
    }

    private <T> PageResult<T> toPage(
            Page<ProductQuestion> page,
            Function<ProductQuestion, T> mapper) {

        return new PageResult<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast());
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User requireUser(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));

        if (Boolean.TRUE.equals(user.getIsBlocked())
                || Boolean.TRUE.equals(user.getIsDeleted())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Your account cannot perform this action");
        }

        return user;
    }

    private String adminName(String adminEmail) {

        if (adminEmail == null || adminEmail.isBlank()) {
            return "Admin";
        }

        return userRepository.findByEmail(adminEmail)
                .map(User::getName)
                .filter(n -> n != null && !n.isBlank())
                .orElse("Admin");
    }

    private String firstName(User user) {

        if (user == null || user.getName() == null || user.getName().isBlank()) {
            return "Customer";
        }

        return user.getName().trim().split("\\s+")[0];
    }

    // trims and collapses spaces / line breaks (questions are single paragraphs)
    private String flatten(String value) {

        return value == null ? "" : value.replaceAll("\\s+", " ").trim();
    }

    private String parseStatus(String status) {

        if (status == null || status.isBlank()
                || "ALL".equalsIgnoreCase(status.trim())) {
            return null;
        }

        String s = status.trim().toUpperCase(Locale.ROOT);

        if (!ProductQuestion.PENDING.equals(s) && !ProductQuestion.ANSWERED.equals(s)) {
            throw bad("Invalid status. Use PENDING, ANSWERED or ALL.");
        }

        return s;
    }

    private int safePage(Integer page) {
        return page == null || page < 0 ? 0 : page;
    }

    private int safeSize(Integer size) {

        if (size == null || size < 1) {
            return DEFAULT_PAGE_SIZE;
        }

        return Math.min(size, MAX_PAGE_SIZE);
    }

    private static ResponseStatusException bad(String m) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, m);
    }

    private static ResponseStatusException notFound(String m) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, m);
    }
}