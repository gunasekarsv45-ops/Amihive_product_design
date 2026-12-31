package ecommerce_backend.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import ecommerce_backend.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // =========================================================
    // PASSWORD ENCODER
    // =========================================================

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    // =========================================================
    // CORS CONFIGURATION
    // =========================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        // Origin PATTERNS (wildcards allowed, works with allowCredentials)
        config.setAllowedOriginPatterns(List.of(
            // Local development (any port)
            "http://localhost:*",
            "http://127.0.0.1:*",

            // Phone / other devices on the same Wi-Fi
            "http://192.168.*.*:*",
            "http://10.*.*.*:*",
            "http://172.16.*.*:*",

            // Deployed frontend (cloud)
            "https://ecom.app.amihive.com",

            // Deployed frontend (Netlify)
            "https://amihive.netlify.app",
            "https://amihiveecom.netlify.app"
        ));

        config.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ));

        config.setAllowedHeaders(List.of("*"));

        config.setAllowCredentials(true);

        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }

    // =========================================================
    // SECURITY FILTER CHAIN
    // =========================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http

            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(
                corsConfigurationSource()
            ))

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // CORS PREFLIGHT (OPTIONS) - always allow
                .requestMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                ).permitAll()

                // SWAGGER / OPENAPI DOCS (public)
                .requestMatchers(
                    "/swagger-ui.html",
                    "/swagger-ui/**",
                    "/v3/api-docs",
                    "/v3/api-docs/**"
                ).permitAll()

                // PUBLIC IMAGES
                .requestMatchers(
                    HttpMethod.GET,
                    "/images/**"
                ).permitAll()

                // PUBLIC STORE INFO
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/public/store-info"
                ).permitAll()

                // PUBLIC USER APIs
                .requestMatchers(
                    "/api/users",
                    "/api/users/login",
                    "/api/users/forgot-password",
                    "/api/users/reset-password"
                ).permitAll()

                // PUBLIC HOME APIs
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/home/**"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/home/products/by-ids"
                ).permitAll()

                // PUBLIC HELP & FAQ APIs
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/faqs"
                ).permitAll()

                // PUBLIC SUPPORT TICKET
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/support/tickets",
                    "/api/support/inquiries",
                    "/api/contact"
                ).permitAll()

                // PRODUCT APIs: GET = public, anything else = admin only
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/products/**"
                ).permitAll()

                .requestMatchers(
                    "/api/products/**"
                ).hasRole("ADMIN")

                // OFFER APIs: GET = public, anything else = admin only
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/offers/**"
                ).permitAll()

                .requestMatchers(
                    "/api/offers/**"
                ).hasRole("ADMIN")

                // PUBLIC REVIEW READ APIs (GET only)
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/reviews/products/*",
                    "/api/reviews/products/*/average",
                    "/api/reviews/products/*/count"
                ).permitAll()

                // PUBLIC PRODUCT Q&A + FREQUENTLY BOUGHT TOGETHER READ (GET only)
                // Asking a question, Notify Me and the rest stay login-only below.
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/questions/products/*",
                    "/api/bundles/products/*"
                ).permitAll()

                // =================================================
                // ADMIN PANEL
                // ADMIN and custom-role STAFF may enter. The module and
                // access-level check (Read / Write / Full) is done by
                // AdminAuthorizationService.isAdmin() in each controller.
                // =================================================

                .requestMatchers(
                    "/api/admin/**"
                ).hasAnyRole("ADMIN", "STAFF")

                // PAYMENT confirm = ADMIN only (must come before "/api/payments/**")
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/payments/*/confirm"
                ).hasRole("ADMIN")

                // AUTHENTICATED PAYMENT APIs
                .requestMatchers(
                    "/api/payments/**"
                ).authenticated()

                // AUTHENTICATED USER APIs
                .requestMatchers(
                    "/api/cart/**",
                    "/api/wishlist/**",
                    "/api/orders/**",
                    "/api/returns/**",
                    "/api/addresses/**",
                    "/api/users/me",
                    "/api/users/me/access",
                    "/api/users/profile",
                    "/api/checkout/**",
                    "/api/notifications/**",
                    "/api/reviews/products/*/my-review",
                    "/api/reviews/**",
                    "/api/profile/**",
                    "/api/questions/**",
                    "/api/notify-me/**",
                    "/api/bundles/**"
                ).authenticated()

                .anyRequest().permitAll()
            )

            // No JWT / unauthenticated request -> 401
            // Authenticated but insufficient role -> 403
            .exceptionHandling(exception -> exception

                .authenticationEntryPoint(
                    (request, response, authException) -> {

                        response.setStatus(
                            HttpServletResponse.SC_UNAUTHORIZED
                        );

                        response.setContentType(
                            "application/json"
                        );

                        response.setCharacterEncoding("UTF-8");

                        response.getWriter().write("""
                            {
                                "success": false,
                                "message": "Authentication required",
                                "data": null,
                                "error": "UNAUTHORIZED"
                            }
                            """);
                    }
                )
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}