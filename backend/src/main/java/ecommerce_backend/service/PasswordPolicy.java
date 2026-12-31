package ecommerce_backend.service;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class PasswordPolicy {

    public static final int MIN_LENGTH = 8;
    public static final int MAX_BYTES = 72; // BCrypt limit

    private static final Pattern UPPER = Pattern.compile("[A-Z]");
    private static final Pattern LOWER = Pattern.compile("[a-z]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[^A-Za-z0-9\\s]");

    private PasswordPolicy() {
    }

    /**
     * Rules: 8+ characters, at least one uppercase letter, one lowercase
     * letter, one number and one special character.
     * Throws 400 with a clear message when a rule is not met.
     */
    public static void validate(
            String password,
            String label) {

        if (password == null || password.isBlank()) {
            throw bad(label + " is required");
        }

        String trimmed = password.trim();

        if (trimmed.length() < MIN_LENGTH) {
            throw bad(label + " must contain at least "
                    + MIN_LENGTH + " characters");
        }

        if (trimmed.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) {
            throw bad(label + " is too long (maximum "
                    + MAX_BYTES + " characters)");
        }

        List<String> missing = new ArrayList<>();

        if (!UPPER.matcher(trimmed).find()) {
            missing.add("an uppercase letter");
        }

        if (!LOWER.matcher(trimmed).find()) {
            missing.add("a lowercase letter");
        }

        if (!DIGIT.matcher(trimmed).find()) {
            missing.add("a number");
        }

        if (!SPECIAL.matcher(trimmed).find()) {
            missing.add("a special character");
        }

        if (!missing.isEmpty()) {
            throw bad(label + " must include "
                    + String.join(", ", missing));
        }
    }

    private static ResponseStatusException bad(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}