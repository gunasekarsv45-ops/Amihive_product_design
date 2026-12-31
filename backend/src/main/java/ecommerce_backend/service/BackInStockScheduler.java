package ecommerce_backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Runs every minute (change with app.notify-me.interval-ms) and alerts the
 * customers waiting for products that are back in stock.
 */
@Component
public class BackInStockScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(BackInStockScheduler.class);

    private final StockNotificationService stockNotificationService;

    public BackInStockScheduler(StockNotificationService stockNotificationService) {
        this.stockNotificationService = stockNotificationService;
    }

    @Scheduled(
            fixedDelayString = "${app.notify-me.interval-ms:60000}",
            initialDelayString = "${app.notify-me.initial-delay-ms:30000}")
    public void run() {

        try {

            stockNotificationService.processRestocks();

        } catch (RuntimeException e) {

            log.warn("Back in stock job failed | reason={}", e.getMessage());
        }
    }
}