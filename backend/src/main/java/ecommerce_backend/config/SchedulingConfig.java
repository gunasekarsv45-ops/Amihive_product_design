package ecommerce_backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

// Turns on @Scheduled jobs (used by BackInStockScheduler).
// Safe even if scheduling is already enabled elsewhere.
@Configuration
@EnableScheduling
public class SchedulingConfig {
}