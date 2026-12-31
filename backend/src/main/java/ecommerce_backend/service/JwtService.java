package ecommerce_backend.service;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import ecommerce_backend.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    // 7 days
    private static final long SEVEN_DAYS_MS =
            1000L * 60 * 60 * 24 * 7;

    private static final int MIN_SECRET_BYTES = 32;

    private final SecretKey signingKey;
    private final long customerExpirationMs;
    private final long adminExpirationMs;

    /**
     * Used by Spring. The secret MUST be configured (JWT_SECRET),
     * otherwise tokens would stop working after every restart.
     */
    @Autowired
    public JwtService(
            @Value("${jwt.secret:}") String secret,
            @Value("${jwt.customer-expiration-ms:604800000}") long customerExpirationMs,
            @Value("${jwt.admin-expiration-ms:604800000}") long adminExpirationMs) {

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET is not set. Add JWT_SECRET (32+ characters) "
                            + "to .env or the server environment variables. "
                            + "Without it every restart logs all users out."
            );
        }

        byte[] keyBytes =
                secret.trim().getBytes(StandardCharsets.UTF_8);

        if (keyBytes.length < MIN_SECRET_BYTES) {
            throw new IllegalStateException(
                    "JWT_SECRET must be at least " + MIN_SECRET_BYTES
                            + " characters long."
            );
        }

        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.customerExpirationMs = customerExpirationMs;
        this.adminExpirationMs = adminExpirationMs;
    }

    /**
     * Convenience constructor (used by the unit tests): default expiry,
     * 7 days for customers and 7 days for admin / staff.
     */
    public JwtService(String secret) {

        this(
                secret,
                SEVEN_DAYS_MS,
                SEVEN_DAYS_MS
        );
    }

    public String generateToken(User user) {

        Integer tokenVersion =
                user.getTokenVersion() != null
                        ? user.getTokenVersion()
                        : 0;

        long now = System.currentTimeMillis();

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("userId", user.getId())
                .claim("role", user.getRole())
                .claim("tokenVersion", tokenVersion)
                .issuedAt(new Date(now))
                .expiration(new Date(now + expirationFor(user)))
                .signWith(signingKey)
                .compact();
    }

    /**
     * Customers (role USER) and admin / custom-role staff
     * each use their own configurable expiry (both 7 days by default).
     */
    private long expirationFor(User user) {

        String role = user.getRole();

        boolean customer =
                role == null
                        || role.isBlank()
                        || "USER".equalsIgnoreCase(role.trim());

        return customer
                ? customerExpirationMs
                : adminExpirationMs;
    }

    public String extractEmail(String token) {

        return extractAllClaims(token)
                .getSubject();
    }

    public Long extractUserId(String token) {

        Number userId = extractAllClaims(token)
                .get("userId", Number.class);

        return userId != null
                ? userId.longValue()
                : null;
    }

    public String extractRole(String token) {

        return extractAllClaims(token)
                .get("role", String.class);
    }

    public Integer extractTokenVersion(String token) {

        Number tokenVersion = extractAllClaims(token)
                .get("tokenVersion", Number.class);

        return tokenVersion != null
                ? tokenVersion.intValue()
                : null;
    }

    public Date extractExpiration(String token) {

        return extractAllClaims(token)
                .getExpiration();
    }

    /**
     * Returns false for a bad signature, a malformed token
     * and an expired token (parsing throws for all three).
     */
    public boolean isTokenValid(String token) {

        try {
            extractAllClaims(token);
            return true;

        } catch (Exception e) {
            return false;
        }
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}