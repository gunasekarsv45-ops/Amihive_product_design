package ecommerce_backend.security;

import java.io.IOException;
import java.util.List;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final AdminAuthorizationService adminAuthorizationService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository,
            AdminAuthorizationService adminAuthorizationService) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader =
                request.getHeader("Authorization");

        if (authHeader == null
                || !authHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token =
                authHeader.substring(7).trim();

        try {

            if (!jwtService.isTokenValid(token)) {

                log.warn(
                        "JWT authentication failed | method={} | path={} | reason=invalid_or_expired_token",
                        request.getMethod(),
                        request.getRequestURI()
                );

                SecurityContextHolder.clearContext();

                filterChain.doFilter(request, response);
                return;
            }

            String email =
                    jwtService.extractEmail(token);

            Long tokenUserId =
                    jwtService.extractUserId(token);

            Integer tokenVersion =
                    jwtService.extractTokenVersion(token);

            User user =
                    userRepository
                            .findByEmail(email)
                            .orElse(null);

            if (user == null) {
                throw new IllegalArgumentException(
                        "Account unavailable");
            }

            if (Boolean.TRUE.equals(
                    user.getIsBlocked())) {

                throw new IllegalArgumentException(
                        "Account blocked");
            }

            if (Boolean.TRUE.equals(
                    user.getIsDeleted())) {

                throw new IllegalArgumentException(
                        "Account deleted");
            }

            if (!Objects.equals(
                    user.getId(),
                    tokenUserId)) {

                throw new IllegalArgumentException(
                        "Invalid token user");
            }

            Integer currentTokenVersion =
                    user.getTokenVersion() != null
                            ? user.getTokenVersion()
                            : 0;

            if (tokenVersion == null
                    || !Objects.equals(
                            tokenVersion,
                            currentTokenVersion)) {

                throw new IllegalArgumentException(
                        "Token has been revoked");
            }

            // USER -> ROLE_USER, ADMIN -> ROLE_ADMIN,
            // any custom role -> ROLE_STAFF + per-module permissions
            List<GrantedAuthority> authorities =
                    adminAuthorizationService.buildAuthorities(user);

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            email,
                            null,
                            authorities
                    );

            SecurityContextHolder
                    .getContext()
                    .setAuthentication(authentication);

        } catch (Exception e) {

            log.warn(
                    "JWT authentication failed | method={} | path={} | reason={}",
                    request.getMethod(),
                    request.getRequestURI(),
                    e.getMessage()
            );

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}