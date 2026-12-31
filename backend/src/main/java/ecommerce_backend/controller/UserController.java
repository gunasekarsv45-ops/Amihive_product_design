package ecommerce_backend.controller;

import java.time.LocalDateTime;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ForgotPasswordRequest;
import ecommerce_backend.dto.LoginRequest;
import ecommerce_backend.dto.ProfileDtos.UpdateProfileRequest;
import ecommerce_backend.dto.ResetPasswordRequest;
import ecommerce_backend.dto.SignupRequest;
import ecommerce_backend.dto.SignupResponse;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.JwtService;
import ecommerce_backend.service.ProfileService;
import ecommerce_backend.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    },
    allowCredentials = "true"
)
public class UserController {

    private static final String CUSTOMER_ROLE = "USER";

    private final UserService userService;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AdminAuthorizationService adminAuthorizationService;
    private final ProfileService profileService;

    private static final Logger log =
            LoggerFactory.getLogger(UserController.class);

    public UserController(
            UserService userService,
            UserRepository userRepository,
            JwtService jwtService,
            AdminAuthorizationService adminAuthorizationService,
            ProfileService profileService) {

        this.userService = userService;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.adminAuthorizationService = adminAuthorizationService;
        this.profileService = profileService;
    }

    // =========================================================
    // 1. SIGNUP
    //    Request : only name, email, mobile, password.
    //    Response: only id, name, email.
    //    Role, blocked flag, token version, loyalty points and dates
    //    are always set by the backend.
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<SignupResponse>> signup(
            @RequestBody SignupRequest request) {

        User candidate =
                new User(
                        request.name(),
                        request.email(),
                        request.password(),
                        normalizeMobile(request.mobile())
                );

        User savedUser =
                userService.signup(candidate);

        SignupResponse data =
                new SignupResponse(
                        savedUser.getId(),
                        savedUser.getName(),
                        savedUser.getEmail()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Signup successful",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // 2. LOGIN (customers, admins and custom-role staff)
    //    "access" (role name + page permissions) is only sent for
    //    admin / staff. Customers do not need it.
    // =========================================================

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponseData>> login(
            @RequestBody LoginRequest request) {

        User user =
                userService.login(
                        request.getEmail(),
                        request.getPassword()
                );

        // Staff with a missing/inactive role must not log in
        try {
            adminAuthorizationService.buildAuthorities(user);
        } catch (IllegalArgumentException e) {

            log.warn(
                    "User login blocked | userId={} | reason={}",
                    user.getId(),
                    e.getMessage()
            );

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    e.getMessage()
            );
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        // Generate JWT after successful BCrypt verification
        String token =
                jwtService.generateToken(user);

        LoginResponseData data =
                new LoginResponseData(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        token
                );

        data.setRole(user.getRole());

        if (!isCustomer(user)) {
            data.setAccess(
                    adminAuthorizationService.getAccessSummary(user)
            );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Login successful",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // 3. AUTO-LOGIN / CURRENT USER
    //    Returns ONLY the minimum the frontend session needs.
    //    Mobile, address, loyalty points etc. come from /api/profile.
    // =========================================================

    @GetMapping("/me")
    public ResponseEntity<?> getLoggedInUser(
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        MeResponse me =
                new MeResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "User authentication is active",
                        me,
                        null
                )
        );
    }

    // =========================================================
    // 3b. CURRENT USER ACCESS (role + page permissions)
    // =========================================================

    @GetMapping("/me/access")
    public ResponseEntity<?> getMyAccess(
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Access retrieved successfully",
                        adminAuthorizationService.getAccessSummary(user),
                        null
                )
        );
    }

    // =========================================================
    // 4. LOGOUT
    // =========================================================

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            Authentication authentication) {

        /*
         * JWT is stateless.
         *
         * There is no HttpSession to invalidate.
         * Frontend should remove the stored JWT after logout.
         */

        User user =
                getAuthenticatedUser(authentication);

        if (user != null) {

            log.info(
                    "User logout successful | userId={} | email={}",
                    user.getId(),
                    maskEmail(user.getEmail())
            );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Logged out successfully",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // 5. GET USER PROFILE
    //    Same response as GET /api/profile (ProfileResponse DTO).
    //    The User entity is never returned.
    // =========================================================

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            return unauthorizedResponse();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Profile retrieved successfully",
                        profileService.getProfile(
                                authentication.getName()
                        ),
                        null
                )
        );
    }

    // =========================================================
    // 6. UPDATE USER PROFILE
    //    Same rules as PUT /api/profile: name, mobile and gender
    //    only, with validation. Email cannot be changed here.
    // =========================================================

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestBody UpdateProfileRequest request,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            return unauthorizedResponse();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Profile updated successfully",
                        profileService.updateProfile(
                                authentication.getName(),
                                request
                        ),
                        null
                )
        );
    }

    // =========================================================
    // 7. FORGOT PASSWORD — request reset link
    // =========================================================

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Email is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        userService.forgotPassword(
                request.getEmail()
        );

        // Always return the same generic message, whether or not the email exists —
        // this prevents anyone from using this endpoint to discover registered emails.
        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "If an account with this email exists, a password reset link has been sent.",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // 8. RESET PASSWORD — submit new password using token
    // =========================================================

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        userService.resetPassword(
                request.getToken(),
                request.getNewPassword()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Password has been reset successfully. You can now log in with your new password.",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // HELPER METHODS
    // =========================================================

    private User getAuthenticatedUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return null;
        }

        String email =
                authentication.getName();

        return userRepository
                .findByEmail(email)
                .orElse(null);
    }

    private boolean isCustomer(
            User user) {

        String role = user.getRole();

        return role == null
                || role.isBlank()
                || CUSTOMER_ROLE.equalsIgnoreCase(role.trim());
    }

    private ResponseEntity<ApiResponse<Void>>
            unauthorizedResponse() {

        return ResponseEntity.status(401)
                .body(
                        new ApiResponse<>(
                                false,
                                "User not authenticated",
                                null,
                                "UNAUTHORIZED"
                        )
                );
    }

    /**
     * Removes spaces, dashes, dots and brackets so "+91 95244 14041"
     * and "+91-9524414041" are stored and validated as "+919524414041".
     */
    private String normalizeMobile(
            String mobile) {

        if (mobile == null) {
            return null;
        }

        return mobile.replaceAll("[\\s\\-().]", "");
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

    // =========================================================
    // /me RESPONSE (minimal session user)
    // =========================================================

    public record MeResponse(
            Long id,
            String name,
            String email,
            String role) {
    }

    // =========================================================
    // LOGIN RESPONSE DATA
    // =========================================================

    public static class LoginResponseData {

        private Long id;
        private String name;
        private String email;
        private String token;
        private String role;
        private Map<String, Object> access;

        public LoginResponseData() {
        }

        public LoginResponseData(
                Long id,
                String name,
                String email,
                String token) {

            this.id = id;
            this.name = name;
            this.email = email;
            this.token = token;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public Map<String, Object> getAccess() {
            return access;
        }

        public void setAccess(Map<String, Object> access) {
            this.access = access;
        }
    }
}