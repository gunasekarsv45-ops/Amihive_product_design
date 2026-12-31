package ecommerce_backend.config;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import ecommerce_backend.entity.Banner;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.BannerRepository;
import ecommerce_backend.repository.UserRepository;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedUsers(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            userRepository.findAll().forEach(user -> {

                if (user.getRole() == null
                        || user.getRole().isBlank()) {

                    user.setRole("USER");
                }

                if (user.getTokenVersion() == null) {
                    user.setTokenVersion(0);
                }

                userRepository.save(user);
            });

            /*
             * Create default admin only if it does not already exist.
             * Existing users/admins are not overwritten.
             */
            if (userRepository
                    .findByEmail("admin@amihive.com")
                    .isEmpty()) {

                User admin = new User(
                        "Admin",
                        "admin@amihive.com",
                        passwordEncoder.encode("admin123"),
                        "9876543210"
                );

                admin.setRole("ADMIN");
                admin.setTokenVersion(0);
                admin.setIsBlocked(false);
                admin.setIsDeleted(false);

                userRepository.save(admin);
            }
        };
    }

    /*
     * Demo banners for a FRESH database only.
     *  - Disabled by default (app.seed.demo-banners=false).
     *  - Runs only when the banners table is completely empty.
     *  - Never edits or recreates banners the admin changed or deleted.
     * Enable with env var SEED_DEMO_BANNERS=true on a fresh DB only.
     */
    @Bean
    CommandLineRunner seedBanners(
            BannerRepository bannerRepository,
            @Value("${app.seed.demo-banners:false}") boolean seedDemoBanners) {

        return args -> {

            if (!seedDemoBanners || bannerRepository.count() > 0) {
                return;
            }

            LocalDate today = LocalDate.now();

            bannerRepository.saveAll(List.of(
                    demo("New Season", "Precision Crafted. Timeless Worn.",
                            "Automatic and mechanical watches with sapphire crystal and hand-finished dials.",
                            "Explore collection", "/products",
                            "/images/banners/home-hero-1.jpg", 1, "Home Hero", today),
                    demo("Leather & Steel", "Straps Made To Be Lived In",
                            "Full-grain leather and brushed steel bracelets, built for every day on the wrist.",
                            "Shop straps", "/products",
                            "/images/banners/home-hero-2.jpg", 2, "Home Hero", today),
                    demo("Limited Edition", "Small Batches. Big Character.",
                            "Numbered releases from independent watchmakers, available while stock lasts.",
                            "View limited pieces", "/products",
                            "/images/banners/home-hero-3.jpg", 3, "Home Hero", today)
            ));

            Banner promo = demo("Atelier Privilege", "Personalise Your Timepiece",
                    "Choose the dial, strap and finish, and we will assemble it for you.",
                    "Customise now", "/products",
                    "/images/banners/home-promo-1.jpg", 1, "Home Promo", today);

            promo.setShowCountdown(true);
            promo.setCountdownEndsAt(LocalDateTime.now().plusDays(30));

            bannerRepository.save(promo);
        };
    }

    private Banner demo(
            String campaign,
            String title,
            String subtitle,
            String ctaText,
            String linkUrl,
            String imageUrl,
            int sortOrder,
            String placement,
            LocalDate today) {

        Banner banner = new Banner(
                title,
                imageUrl,
                placement,
                today.minusDays(1),
                today.plusYears(1),
                "ACTIVE",
                linkUrl
        );

        banner.setCampaign(campaign);
        banner.setSubtitle(subtitle);
        banner.setCtaText(ctaText);
        banner.setSortOrder(sortOrder);
        banner.setDevice("All");
        banner.setShowCountdown(false);

        return banner;
    }
}