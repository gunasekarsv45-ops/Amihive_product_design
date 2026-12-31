package ecommerce_backend.config;

import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerGroupConfig {

    // ---------------- ADMIN SIDE ----------------
    @Bean
    public GroupedOpenApi adminApi() {
        return GroupedOpenApi.builder()
                .group("admin-side")
                .displayName("Admin Side APIs")
                .pathsToMatch(
                        "/api/admin/**",
                        "/api/reviews/admin/**",
                        // shared auth endpoints (admin also logs in through these)
                        "/api/users/login",
                        "/api/users/logout",
                        "/api/users/me",
                        "/api/users/me/access"
                )
                .build();
    }

    // ---------------- CUSTOMER SIDE ----------------
    @Bean
    public GroupedOpenApi customerApi() {
        return GroupedOpenApi.builder()
                .group("customer-side")
                .displayName("Customer Side APIs")
                .pathsToMatch(
                        "/api/addresses/**",
                        "/api/bundles/**",
                        "/api/cart/**",
                        "/api/checkout/**",
                        "/api/contact/**",
                        "/api/faqs/**",
                        "/api/home/**",
                        "/api/notifications/**",
                        "/api/notify-me/**",
                        "/api/offers/**",
                        "/api/orders/**",
                        "/api/payments/**",
                        "/api/products/**",
                        "/api/profile/**",
                        "/api/public/**",
                        "/api/questions/**",
                        "/api/returns/**",
                        "/api/reviews/**",
                        "/api/search/**",
                        "/api/store/**",
                        "/api/support/**",
                        "/api/users/**",
                        "/api/wishlist/**"
                )
                // review admin endpoints belong to the admin group
                .pathsToExclude("/api/reviews/admin/**")
                .build();
    }
}