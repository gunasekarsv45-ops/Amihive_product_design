package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ProfileDtos.ChangePasswordRequest;
import ecommerce_backend.dto.ProfileDtos.ProfileResponse;
import ecommerce_backend.dto.ProfileDtos.UpdateProfileRequest;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.OfferRepository;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.repository.WishlistRepository;

@Service
public class ProfileService {

    private static final int MAX_NAME_LENGTH = 100;

    private static final Pattern MOBILE_PATTERN =
            Pattern.compile("^\\+?[0-9]{10,15}$");

    private static final Set<String> GENDERS =
            Set.of("MALE", "FEMALE", "PREFER_NOT_TO_SAY");

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final WishlistRepository wishlistRepository;
    private final AddressRepository addressRepository;
    private final OfferRepository offerRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(
            UserRepository userRepository,
            OrderRepository orderRepository,
            WishlistRepository wishlistRepository,
            AddressRepository addressRepository,
            OfferRepository offerRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.wishlistRepository = wishlistRepository;
        this.addressRepository = addressRepository;
        this.offerRepository = offerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {

        return toResponse(findUser(email));
    }

    // Name (or first/last name), mobile and gender.
    // Email is read-only because the JWT is tied to it.
    // null = leave unchanged, blank mobile/gender = clear it.
    @Transactional
    public ProfileResponse updateProfile(
            String email,
            UpdateProfileRequest request) {

        if (request == null) {
            throw bad("Request body is required");
        }

        User user = findUser(email);

        // ----- name -----
        if (request.firstName() != null || request.lastName() != null) {

            String[] current = splitName(user.getName());

            String first = request.firstName() != null
                    ? request.firstName().trim() : current[0];

            String last = request.lastName() != null
                    ? request.lastName().trim() : current[1];

            if (first.isEmpty()) {
                throw bad("First name is required");
            }

            String fullName = last.isEmpty() ? first : first + " " + last;

            if (fullName.length() > MAX_NAME_LENGTH) {
                throw bad("Name must be " + MAX_NAME_LENGTH
                        + " characters or fewer");
            }

            user.setName(fullName);

        } else if (request.name() != null) {

            String name = request.name().trim();

            if (name.isEmpty()) {
                throw bad("Name is required");
            }

            if (name.length() > MAX_NAME_LENGTH) {
                throw bad("Name must be " + MAX_NAME_LENGTH
                        + " characters or fewer");
            }

            user.setName(name);
        }

        // ----- mobile -----
        if (request.mobile() != null) {

            // "+91 95244 14041" and "+91-9524414041" are stored as "+919524414041"
            String mobile = request.mobile()
                    .replaceAll("[\\s\\-().]", "");

            if (mobile.isEmpty()) {

                user.setMobile(null);

            } else {

                if (!MOBILE_PATTERN.matcher(mobile).matches()) {
                    throw bad("Please enter a valid mobile number");
                }

                user.setMobile(mobile);
            }
        }

        // ----- gender -----
        if (request.gender() != null) {

            String gender = request.gender().trim();

            if (gender.isEmpty()) {

                user.setGender(null);

            } else {

                String normalized = gender.toUpperCase()
                        .replace(' ', '_')
                        .replace('-', '_');

                if (!GENDERS.contains(normalized)) {
                    throw bad("Gender must be MALE, FEMALE or PREFER_NOT_TO_SAY");
                }

                user.setGender(normalized);
            }
        }

        userRepository.save(user);

        return toResponse(user);
    }

    // Requires the current password. All older tokens stop working
    // (tokenVersion + 1), so the customer signs in again afterwards.
    @Transactional
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        if (request == null
                || request.currentPassword() == null
                || request.currentPassword().isBlank()) {

            throw bad("Current password is required");
        }

        User user = findUser(email);

        String current = request.currentPassword().trim();

        if (!passwordEncoder.matches(current, user.getPassword())) {
            throw bad("Current password is incorrect");
        }

        // 8+ characters with uppercase, lowercase, number and special character
        PasswordPolicy.validate(request.newPassword(), "New password");

        String newPassword = request.newPassword().trim();

        if (newPassword.equals(current)) {
            throw bad("New password must be different from the current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));

        int version = user.getTokenVersion() != null
                ? user.getTokenVersion() : 0;

        user.setTokenVersion(version + 1);

        userRepository.save(user);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User findUser(String email) {

        if (email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));
    }

    // "Gunasekaran S" -> ["Gunasekaran", "S"]; single word -> [word, ""]
    private String[] splitName(String fullName) {

        if (fullName == null || fullName.isBlank()) {
            return new String[] { "", "" };
        }

        String trimmed = fullName.trim();
        int space = trimmed.indexOf(' ');

        if (space < 0) {
            return new String[] { trimmed, "" };
        }

        return new String[] {
                trimmed.substring(0, space),
                trimmed.substring(space + 1).trim()
        };
    }

    private ProfileResponse toResponse(User user) {

        Long orders = orderRepository.countByUserId(user.getId());
        Double spent = orderRepository.sumTotalAmountByUserId(user.getId());

        long points = user.getLoyaltyPoints() == null
                ? 0L : user.getLoyaltyPoints();

        long coupons = offerRepository.countAvailableCoupons(
                LocalDateTime.now());

        String[] parts = splitName(user.getName());

        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getMobile(),
                user.getCountry(),
                user.getRole(),
                user.getCreatedAt(),
                orders == null ? 0L : orders,
                spent == null ? 0.0 : spent,
                wishlistRepository.countByUserId(user.getId()),
                addressRepository.findByUserId(user.getId()).size(),
                points,
                coupons,
                parts[0],
                parts[1],
                user.getGender()
        );
    }

    private ResponseStatusException bad(String message) {

        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}