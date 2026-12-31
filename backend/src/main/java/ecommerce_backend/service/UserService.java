package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CustomerKpiResponse;
import ecommerce_backend.dto.CustomerLocationResponse;
import ecommerce_backend.dto.CustomerRequest;
import ecommerce_backend.dto.CustomerResponse;
import ecommerce_backend.dto.CustomerSegmentCountResponse;
import ecommerce_backend.dto.RecentSignupResponse;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.SupportTicketRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private static final Logger log =
            LoggerFactory.getLogger(UserService.class);

    private static final int RESET_TOKEN_VALID_MINUTES = 15;
    private static final String CUSTOMER_ROLE = "USER";

    private static final int MIN_NAME_LENGTH = 2;
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_EMAIL_LENGTH = 254;

    // Letters (any language), spaces, dots, apostrophes and hyphens
    private static final Pattern NAME_PATTERN =
            Pattern.compile("^\\p{L}[\\p{L} .'\\-]*$");

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");

    // Optional "+", then 10 to 15 digits (country code included)
    private static final Pattern MOBILE_PATTERN =
            Pattern.compile("^\\+?[0-9]{10,15}$");

    // Indian numbers: 10 digits starting with 6, 7, 8 or 9
    private static final Pattern INDIA_NATIONAL_PATTERN =
            Pattern.compile("^[6-9][0-9]{9}$");

    public UserService(
            UserRepository userRepository,
            OrderRepository orderRepository,
            SupportTicketRepository supportTicketRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.supportTicketRepository = supportTicketRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // ───────────── SIGNUP / LOGIN ─────────────

    public User signup(User user) {

        // ----- name -----
        if (user.getName() == null || user.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name is required"
            );
        }

        String name = user.getName().trim();

        if (name.length() < MIN_NAME_LENGTH) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name must be at least " + MIN_NAME_LENGTH + " characters"
            );
        }

        if (name.length() > MAX_NAME_LENGTH) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name must be " + MAX_NAME_LENGTH + " characters or fewer"
            );
        }

        if (!NAME_PATTERN.matcher(name).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name can contain only letters, spaces, dots, apostrophes and hyphens"
            );
        }

        // ----- email -----
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email is required"
            );
        }

        String email = user.getEmail().trim();

        if (email.length() > MAX_EMAIL_LENGTH
                || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid email address"
            );
        }

        // ----- mobile (required) -----
        String mobile = validateMobile(user.getMobile());

        // ----- password -----
        validatePassword(user.getPassword(), "Password");

        // ----- duplicate email -----
        User existingUser = userRepository
                .findByEmail(email)
                .orElse(null);

        if (existingUser != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        User customer = new User(
                name,
                email,
                passwordEncoder.encode(user.getPassword().trim()),
                mobile
        );

        customer.setRole(CUSTOMER_ROLE);

        User savedUser =
                userRepository.save(customer);

        log.info(
                "Customer signup successful | userId={} | email={}",
                savedUser.getId(),
                maskEmail(savedUser.getEmail())
        );

        return savedUser;
    }

    public User login(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email and password are required"
            );
        }

        User user = userRepository
                .findByEmail(email.trim())
                .orElseThrow(() -> {

                    log.warn(
                            "User login failed | email={} | reason=invalid_credentials",
                            maskEmail(email)
                    );

                    return new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "Invalid credentials"
                    );
                });

        boolean passwordMatches =
                passwordEncoder.matches(
                        password.trim(),
                        user.getPassword()
                );

        if (!passwordMatches) {

            log.warn(
                    "User login failed | email={} | reason=invalid_credentials",
                    maskEmail(email)
            );

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid credentials"
            );
        }

        if (user.getRole() == null ||
                user.getRole().isBlank()) {

            user.setRole("USER");
            userRepository.save(user);
        }

        if (Boolean.TRUE.equals(user.getIsBlocked())) {

            log.warn(
                    "User login blocked | userId={} | email={} | reason=account_blocked",
                    user.getId(),
                    maskEmail(user.getEmail())
            );

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account has been blocked. Please contact support."
            );
        }

        if (Boolean.TRUE.equals(user.getIsDeleted())) {

            log.warn(
                    "User login blocked | userId={} | email={} | reason=account_deleted",
                    user.getId(),
                    maskEmail(user.getEmail())
            );

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This account no longer exists. Please contact support."
            );
        }

        log.info(
                "User login successful | userId={} | email={} | role={}",
                user.getId(),
                maskEmail(user.getEmail()),
                user.getRole()
        );

        return user;
    }

    // ───────────── CUSTOMER MANAGEMENT ─────────────

    public List<CustomerResponse> getAllCustomers() {

        List<User> users =
                userRepository.findByRoleAndNotDeleted(CUSTOMER_ROLE);

        Map<Long, Object[]> statsMap =
                buildStatsMap();

        return users.stream()
                .map(u ->
                        mapToCustomerResponse(
                                u,
                                statsMap.get(u.getId())
                        )
                )
                .collect(Collectors.toList());
    }

    public Optional<CustomerResponse> getCustomerById(Long id) {

        return userRepository.findById(id)
                .filter(user ->
                        CUSTOMER_ROLE.equals(user.getRole()))
                .filter(user ->
                        !Boolean.TRUE.equals(user.getIsDeleted()))
                .map(user -> {

                    Long orderCount =
                            orderRepository.countByUserId(user.getId());

                    Double totalSpent =
                            orderRepository.sumTotalAmountByUserId(
                                    user.getId()
                            );

                    LocalDateTime lastOrder =
                            orderRepository.findLastOrderDateByUserId(
                                    user.getId()
                            );

                    return mapToCustomerResponse(
                            user,
                            orderCount,
                            totalSpent,
                            lastOrder
                    );
                });
    }

    public List<CustomerResponse> searchCustomers(
            String keyword) {

        List<User> users =
                userRepository.searchCustomers(
                        CUSTOMER_ROLE,
                        keyword
                );

        Map<Long, Object[]> statsMap =
                buildStatsMap();

        return users.stream()
                .map(u ->
                        mapToCustomerResponse(
                                u,
                                statsMap.get(u.getId())
                        )
                )
                .collect(Collectors.toList());
    }

    public CustomerResponse createCustomer(
            CustomerRequest request) {

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name is required"
            );
        }

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email is required"
            );
        }

        String email =
                request.getEmail().trim();

        userRepository.findByEmail(email)
                .ifPresent(u -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Email already registered"
                    );
                });

        User user = new User();

        user.setName(
                request.getName().trim()
        );

        user.setEmail(email);

        user.setMobile(
                request.getPhone()
        );

        user.setAddress(
                request.getAddress()
        );

        user.setCity(
                request.getCity()
        );

        user.setPincode(
                request.getPincode()
        );

        user.setCountry(
                (request.getCountry() != null &&
                        !request.getCountry().isBlank())
                        ? request.getCountry()
                        : "India"
        );

        user.setRole(CUSTOMER_ROLE);

        user.setIsBlocked(false);

        user.setIsDeleted(false);

        user.setSegment(
                (request.getSegment() != null &&
                        !request.getSegment().isBlank())
                        ? request.getSegment()
                        : "New"
        );

        user.setPassword(
                passwordEncoder.encode(
                        UUID.randomUUID().toString()
                )
        );

        String resetToken =
                UUID.randomUUID().toString();

        user.setResetToken(resetToken);

        user.setResetTokenExpiry(
                LocalDateTime.now()
                        .plusMinutes(
                                RESET_TOKEN_VALID_MINUTES
                        )
        );

        User saved =
                userRepository.save(user);

        emailService.sendPasswordResetEmail(
                saved.getEmail(),
                resetToken
        );

        return mapToCustomerResponse(
                saved,
                0L,
                0.0,
                null
        );
    }

    public Optional<CustomerResponse> updateCustomer(
            Long id,
            CustomerRequest request) {

        return userRepository.findById(id)
                .filter(user ->
                        CUSTOMER_ROLE.equals(user.getRole()))
                .filter(user ->
                        !Boolean.TRUE.equals(user.getIsDeleted()))
                .map(user -> {

                    if (request.getName() != null &&
                            !request.getName().isBlank()) {

                        user.setName(
                                request.getName().trim()
                        );
                    }

                    if (request.getEmail() != null &&
                            !request.getEmail().isBlank()) {

                        String newEmail =
                                request.getEmail().trim();

                        if (!newEmail.equalsIgnoreCase(
                                user.getEmail())) {

                            userRepository
                                    .findByEmail(newEmail)
                                    .ifPresent(existing -> {

                                        if (!existing.getId()
                                                .equals(user.getId())) {

                                            throw new ResponseStatusException(
                                                    HttpStatus.CONFLICT,
                                                    "Email already registered"
                                            );
                                        }
                                    });

                            user.setEmail(newEmail);
                        }
                    }

                    if (request.getPhone() != null) {
                        user.setMobile(
                                request.getPhone()
                        );
                    }

                    if (request.getAddress() != null) {
                        user.setAddress(
                                request.getAddress()
                        );
                    }

                    if (request.getCity() != null) {
                        user.setCity(
                                request.getCity()
                        );
                    }

                    if (request.getPincode() != null) {
                        user.setPincode(
                                request.getPincode()
                        );
                    }

                    if (request.getCountry() != null) {
                        user.setCountry(
                                request.getCountry()
                        );
                    }

                    if (request.getSegment() != null &&
                            !request.getSegment().isBlank()) {

                        user.setSegment(
                                request.getSegment()
                        );
                    }

                    User updated =
                            userRepository.save(user);

                    Long orderCount =
                            orderRepository.countByUserId(
                                    updated.getId()
                            );

                    Double totalSpent =
                            orderRepository.sumTotalAmountByUserId(
                                    updated.getId()
                            );

                    LocalDateTime lastOrder =
                            orderRepository.findLastOrderDateByUserId(
                                    updated.getId()
                            );

                    return mapToCustomerResponse(
                            updated,
                            orderCount,
                            totalSpent,
                            lastOrder
                    );
                });
    }

    public boolean deleteCustomer(Long id) {

        return userRepository.findById(id)
                .filter(user ->
                        CUSTOMER_ROLE.equals(user.getRole()))
                .filter(user ->
                        !Boolean.TRUE.equals(user.getIsDeleted()))
                .map(user -> {

                    user.setIsDeleted(true);

                    userRepository.save(user);

                    return true;
                })
                .orElse(false);
    }

    public Optional<CustomerResponse> blockCustomer(
            Long id) {

        return userRepository.findById(id)
                .filter(user ->
                        CUSTOMER_ROLE.equals(user.getRole()))
                .filter(user ->
                        !Boolean.TRUE.equals(user.getIsDeleted()))
                .map(user -> {

                    user.setIsBlocked(true);

                    User updated =
                            userRepository.save(user);

                    return mapToCustomerResponse(
                            updated,
                            buildStatsMap()
                                    .get(updated.getId())
                    );
                });
    }

    public Optional<CustomerResponse> unblockCustomer(
            Long id) {

        return userRepository.findById(id)
                .filter(user ->
                        CUSTOMER_ROLE.equals(user.getRole()))
                .filter(user ->
                        !Boolean.TRUE.equals(user.getIsDeleted()))
                .map(user -> {

                    user.setIsBlocked(false);

                    User updated =
                            userRepository.save(user);

                    return mapToCustomerResponse(
                            updated,
                            buildStatsMap()
                                    .get(updated.getId())
                    );
                });
    }

    public List<CustomerSegmentCountResponse> getSegmentCounts() {

        List<Object[]> rows =
                userRepository.countByRoleGroupedBySegment(
                        CUSTOMER_ROLE
                );

        return rows.stream()
                .map(r ->
                        new CustomerSegmentCountResponse(
                                (String) r[0],
                                (Long) r[1]
                        )
                )
                .collect(Collectors.toList());
    }

    public List<RecentSignupResponse> getRecentSignups(
            int limit) {

        return userRepository
                .findRecentCustomers(CUSTOMER_ROLE)
                .stream()
                .limit(limit)
                .map(u ->
                        new RecentSignupResponse(
                                u.getId(),
                                u.getName(),
                                u.getEmail(),
                                u.getMobile(),
                                u.getCreatedAt()
                        )
                )
                .collect(Collectors.toList());
    }

    public List<CustomerLocationResponse>
            getCustomersByLocation() {

        List<Object[]> rows =
                userRepository.countByRoleGroupedByCountry(
                        CUSTOMER_ROLE
                );

        long total =
                rows.stream()
                        .mapToLong(r -> (Long) r[1])
                        .sum();

        return rows.stream()
                .map(r -> {

                    String country =
                            (String) r[0];

                    Long count =
                            (Long) r[1];

                    Double percentage =
                            total > 0
                                    ? (count * 100.0 / total)
                                    : 0.0;

                    return new CustomerLocationResponse(
                            country,
                            count,
                            percentage
                    );
                })
                .sorted((a, b) ->
                        Long.compare(
                                b.getCount(),
                                a.getCount()
                        )
                )
                .collect(Collectors.toList());
    }

    public CustomerKpiResponse getCustomerKpis() {

        List<User> allCustomers =
                userRepository.findByRoleAndNotDeleted(
                        CUSTOMER_ROLE
                );

        long total =
                allCustomers.size();

        long active =
                allCustomers.stream()
                        .filter(u ->
                                !Boolean.TRUE.equals(
                                        u.getIsBlocked()
                                )
                        )
                        .count();

        LocalDateTime thirtyDaysAgo =
                LocalDateTime.now().minusDays(30);

        long newCustomers =
                allCustomers.stream()
                        .filter(u ->
                                u.getCreatedAt() != null &&
                                u.getCreatedAt()
                                        .isAfter(thirtyDaysAgo)
                        )
                        .count();

        Map<Long, Object[]> statsMap =
                buildStatsMap();

        double totalSpent =
                statsMap.values().stream()
                        .mapToDouble(r ->
                                (Double) r[2])
                        .sum();

        double avgSpend =
                total > 0
                        ? totalSpent / total
                        : 0.0;

        Long openTickets =
                supportTicketRepository
                        .countOpenTickets();

        return new CustomerKpiResponse(
                total,
                active,
                newCustomers,
                avgSpend,
                openTickets != null
                        ? openTickets
                        : 0L
        );
    }

    // ───────────── FORGOT PASSWORD / RESET PASSWORD ─────────────

    @org.springframework.transaction.annotation.Transactional
    public void forgotPassword(String email) {

        Optional<User> userOpt =
                userRepository.findByEmail(
                        email.trim()
                );

        if (userOpt.isEmpty()) {
            return;
        }

        User user =
                userOpt.get();

        // Blocked / deleted accounts never receive a reset link.
        // The caller still sees the same generic response.
        if (Boolean.TRUE.equals(user.getIsBlocked())
                || Boolean.TRUE.equals(user.getIsDeleted())) {

            log.warn(
                    "Password reset ignored | userId={} | reason=account_unavailable",
                    user.getId()
            );

            return;
        }

        String token =
                UUID.randomUUID().toString();

        user.setResetToken(token);

        user.setResetTokenExpiry(
                LocalDateTime.now()
                        .plusMinutes(
                                RESET_TOKEN_VALID_MINUTES
                        )
        );

        userRepository.save(user);

        log.info(
                "Password reset requested | userId={} | email={}",
                user.getId(),
                maskEmail(user.getEmail())
        );

        // A mail failure must not change the API response, otherwise the
        // endpoint would reveal which emails are registered.
        try {

            emailService.sendPasswordResetEmail(
                    user.getEmail(),
                    token
            );

            log.info(
                    "Password reset email processing completed | userId={} | email={}",
                    user.getId(),
                    maskEmail(user.getEmail())
            );

        } catch (RuntimeException e) {

            log.error(
                    "Password reset email could not be sent | userId={} | email={} | error={}",
                    user.getId(),
                    maskEmail(user.getEmail()),
                    e.getMessage()
            );
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public void resetPassword(
            String token,
            String newPassword) {

        if (token == null ||
                token.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reset token is required"
            );
        }

        validatePassword(newPassword, "New password");

        User user =
                userRepository.findByResetToken(
                        token.trim()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Invalid or expired reset link"
                        )
                );

        if (user.getResetTokenExpiry() == null ||
                user.getResetTokenExpiry()
                        .isBefore(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or expired reset link"
            );
        }

        if (Boolean.TRUE.equals(user.getIsBlocked())
                || Boolean.TRUE.equals(user.getIsDeleted())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or expired reset link"
            );
        }

        user.setPassword(
                passwordEncoder.encode(
                        newPassword.trim()
                )
        );

        user.setResetToken(null);

        user.setResetTokenExpiry(null);

        // Revoke every JWT issued before the reset
        // (JwtAuthenticationFilter compares tokenVersion).
        int currentVersion =
                user.getTokenVersion() != null
                        ? user.getTokenVersion()
                        : 0;

        user.setTokenVersion(currentVersion + 1);

        userRepository.save(user);

        log.info(
                "Password reset completed | userId={} | email={}",
                user.getId(),
                maskEmail(user.getEmail())
        );
    }

    // ───────────── PRIVATE HELPERS ─────────────

    private void validatePassword(
            String password,
            String label) {

        PasswordPolicy.validate(password, label);
    }

    /**
     * Required. Spaces, dashes, dots and brackets are removed first, so
     * "+91 95244 14041" becomes "+919524414041".
     * A number starting with +91 (or a bare 10-digit number) must be a
     * valid Indian mobile: 10 digits starting with 6, 7, 8 or 9.
     */
    private String validateMobile(
            String rawMobile) {

        if (rawMobile == null || rawMobile.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mobile number is required"
            );
        }

        String mobile =
                rawMobile.replaceAll("[\\s\\-().]", "");

        if (!MOBILE_PATTERN.matcher(mobile).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid mobile number"
            );
        }

        String nationalNumber = null;

        if (mobile.startsWith("+91")) {
            nationalNumber = mobile.substring(3);
        } else if (mobile.matches("^[0-9]{10}$")) {
            nationalNumber = mobile;
        }

        if (nationalNumber != null
                && !INDIA_NATIONAL_PATTERN.matcher(nationalNumber).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9"
            );
        }

        return mobile;
    }

    private Map<Long, Object[]> buildStatsMap() {

        Map<Long, Object[]> map =
                new HashMap<>();

        for (Object[] row :
                orderRepository.getCustomerOrderStatsBulk()) {

            Long userId =
                    (Long) row[0];

            map.put(userId, row);
        }

        return map;
    }

    private CustomerResponse mapToCustomerResponse(
            User user,
            Object[] statsRow) {

        Long orderCount =
                statsRow != null
                        ? (Long) statsRow[1]
                        : 0L;

        Double totalSpent =
                statsRow != null
                        ? (Double) statsRow[2]
                        : 0.0;

        LocalDateTime lastOrder =
                statsRow != null
                        ? (LocalDateTime) statsRow[3]
                        : null;

        return mapToCustomerResponse(
                user,
                orderCount,
                totalSpent,
                lastOrder
        );
    }

    private CustomerResponse mapToCustomerResponse(
            User user,
            Long orderCount,
            Double totalSpent,
            LocalDateTime lastOrder) {

        boolean blocked =
                Boolean.TRUE.equals(
                        user.getIsBlocked()
                );

        String status =
                blocked
                        ? "Inactive"
                        : "Active";

        return new CustomerResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getMobile(),
                user.getAddress(),
                user.getCity(),
                user.getPincode(),
                user.getSegment(),
                orderCount != null
                        ? orderCount
                        : 0L,
                totalSpent != null
                        ? totalSpent
                        : 0.0,
                user.getCreatedAt(),
                lastOrder,
                status
        );
    }

    private String maskEmail(
            String email) {

        if (email == null ||
                email.isBlank()) {

            return "unknown";
        }

        int atIndex =
                email.indexOf('@');

        if (atIndex <= 1) {
            return "***";
        }

        return email.charAt(0)
                + "***"
                + email.substring(atIndex);
    }
}