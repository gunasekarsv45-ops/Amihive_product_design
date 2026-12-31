package ecommerce_backend.service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.databind.ObjectMapper;

import ecommerce_backend.entity.Bill;
import ecommerce_backend.entity.BillItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.Vendor;
import ecommerce_backend.entity.VendorPurchaseOrder;
import ecommerce_backend.entity.VendorPurchaseOrderItem;
import jakarta.annotation.PreDestroy;

@Service
public class EmailService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailService.class);

    private static final AtomicInteger THREAD_COUNTER =
            new AtomicInteger();

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy");

    private static final String RESEND_URL = "https://api.resend.com/emails";

    private static final int MAX_ATTEMPTS = 2;

    private final JavaMailSender mailSender;
    private final String frontendBaseUrl;
    private final String productPath;      // frontend product page path, e.g. /product/
    private final String fromAddress;      // SMTP sender (spring.mail.username)
    private final String resendApiKey;     // if set, Resend is used instead of SMTP
    private final String resendFrom;       // e.g. "Amihive <no-reply@amihive.com>"

    // HTTP/1.1 avoids stale HTTP/2 connection resets after idle periods.
    private final HttpClient httpClient = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Emails are sent on background threads so API requests never wait on the mail provider.
    private final ExecutorService mailExecutor =
            Executors.newFixedThreadPool(2, runnable -> {

                Thread thread = new Thread(
                        runnable,
                        "mail-sender-" + THREAD_COUNTER.incrementAndGet()
                );

                thread.setDaemon(true);
                return thread;
            });

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.frontend.base-url:http://localhost:3000}")
            String frontendBaseUrl,
            @Value("${app.frontend.product-path:/product/}")
            String productPath,
            @Value("${spring.mail.username:}")
            String fromAddress,
            @Value("${app.mail.resend.api-key:}")
            String resendApiKey,
            @Value("${app.mail.from:}")
            String resendFrom) {

        this.mailSender = mailSender;

        this.fromAddress =
                fromAddress == null ? "" : fromAddress.trim();

        this.resendApiKey =
                resendApiKey == null ? "" : resendApiKey.trim();

        this.resendFrom =
                resendFrom == null ? "" : resendFrom.trim();

        this.frontendBaseUrl =
                frontendBaseUrl.endsWith("/")
                        ? frontendBaseUrl.substring(
                                0, frontendBaseUrl.length() - 1)
                        : frontendBaseUrl;

        String path = productPath == null || productPath.isBlank()
                ? "/product/" : productPath.trim();

        if (!path.startsWith("/")) {
            path = "/" + path;
        }

        if (!path.endsWith("/")) {
            path = path + "/";
        }

        this.productPath = path;

        log.info("Mail provider = {}", this.resendApiKey.isEmpty() ? "SMTP" : "RESEND");
    }

    // =========================================================
    // PASSWORD RESET (background thread, fire and forget)
    // =========================================================

    public void sendPasswordResetEmail(
            String toEmail,
            String resetToken) {

        String resetLink =
                frontendBaseUrl
                        + "/reset-password?token="
                        + resetToken;

        String subject = "Reset Your Amihive Password";

        String text =
                "Hi,\n\n" +
                "We received a request to reset your Amihive account password.\n\n" +
                "Click the link below to set a new password:\n" +
                resetLink + "\n\n" +
                "This link will expire in 15 minutes. If you did not request this, " +
                "please ignore this email — your password will remain unchanged.\n\n" +
                "Thanks,\n" +
                "Amihive Team";

        log.info(
                "Password reset email queued | email={} | provider={}",
                maskEmail(toEmail),
                resendApiKey.isEmpty() ? "SMTP" : "RESEND"
        );

        mailExecutor.execute(() -> {

            try {

                deliver(toEmail, subject, text);

                log.info(
                        "Password reset email sent successfully | email={}",
                        maskEmail(toEmail)
                );

            } catch (Exception e) {

                log.error(
                        "Password reset email failed | email={} | error={} | rootCause={}",
                        maskEmail(toEmail),
                        e.getMessage(),
                        rootCauseMessage(e),
                        e   // full stack trace
                );
            }
        });
    }

    // =========================================================
    // BACK IN STOCK (background thread, fire and forget)
    // =========================================================

    /**
     * Tells a customer that a product they asked about (Notify Me) is
     * available again. Sent on a background thread; a mail problem is only
     * logged and never breaks the stock update.
     */
    public void sendBackInStockEmail(
            String toEmail,
            String productName,
            Long productId) {

        if (toEmail == null || toEmail.isBlank()) {
            return;
        }

        String productLink =
                frontendBaseUrl + productPath + productId;

        String subject = productName + " is back in stock - Amihive";

        String text =
                "Hi,\n\n" +
                "Good news! " + productName + " is back in stock.\n\n" +
                "Order it before it sells out:\n" +
                productLink + "\n\n" +
                "You are receiving this email because you tapped Notify Me on this product.\n\n" +
                "Thanks,\n" +
                "Amihive Team";

        log.info(
                "Back in stock email queued | email={} | productId={} | provider={}",
                maskEmail(toEmail),
                productId,
                resendApiKey.isEmpty() ? "SMTP" : "RESEND"
        );

        mailExecutor.execute(() -> {

            try {

                deliver(toEmail, subject, text);

                log.info(
                        "Back in stock email sent successfully | email={} | productId={}",
                        maskEmail(toEmail),
                        productId
                );

            } catch (Exception e) {

                log.error(
                        "Back in stock email failed | email={} | productId={} | rootCause={}",
                        maskEmail(toEmail),
                        productId,
                        rootCauseMessage(e),
                        e
                );
            }
        });
    }

    // =========================================================
    // PURCHASE ORDER (synchronous on purpose)
    // =========================================================

    /**
     * Mails a purchase order to the vendor.
     *
     * The mail carries products and quantities only. No price is included:
     * the vendor tells us his unit price, and it is entered when the goods
     * are received.
     *
     * SYNCHRONOUS on purpose: the caller must know whether the mail really went
     * out before marking the PO as "mailSent" / SENT. On failure it throws, so
     * nothing is saved. Must be called inside a transaction (reads lazy PO items).
     */
    public void sendPurchaseOrderEmail(String toEmail, VendorPurchaseOrder po) {

        ensureMailConfigured();

        Vendor vendor = po.getVendor();

        StringBuilder body = new StringBuilder();

        body.append("Dear ").append(vendor.getContactPerson()).append(",\n\n")
            .append("Please find our purchase order below. ")
            .append("Kindly confirm availability and arrange delivery, ")
            .append("and share your unit prices with the delivery.\n\n")
            .append("PO Number: ").append(po.getPoNumber()).append("\n")
            .append("Order Date: ").append(po.getOrderDate().format(DATE_FMT)).append("\n");

        if (po.getExpectedDate() != null) {
            body.append("Expected Delivery: ")
                .append(po.getExpectedDate().format(DATE_FMT)).append("\n");
        }

        body.append("\nItems:\n");

        int n = 1;

        for (VendorPurchaseOrderItem item : po.getItems()) {

            Product p = item.getProduct();

            body.append(n++).append(". ").append(p.getName());

            if (p.getSku() != null && !p.getSku().isBlank()) {
                body.append(" (SKU: ").append(p.getSku()).append(")");
            }

            body.append(" | Ordered: ").append(item.getOrderedQty())
                .append(" | Pending: ").append(item.getPendingQty())
                .append("\n");
        }

        if (po.getNotes() != null && !po.getNotes().isBlank()) {
            body.append("\nNotes: ").append(po.getNotes()).append("\n");
        }

        body.append("\nThanks,\nAmihive Team");

        String subject = "Purchase Order " + po.getPoNumber() + " - Amihive";

        try {

            deliver(toEmail, subject, body.toString());

            log.info("Purchase order email sent | po={} | email={} | provider={}",
                    po.getPoNumber(), maskEmail(toEmail),
                    resendApiKey.isEmpty() ? "SMTP" : "RESEND");

        } catch (Exception e) {

            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }

            log.error("Purchase order email failed | po={} | email={} | rootCause={}",
                    po.getPoNumber(), maskEmail(toEmail), rootCauseMessage(e), e);

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not send mail to vendor: " + rootCauseMessage(e));
        }
    }

    // =========================================================
    // VENDOR BILL (synchronous on purpose)
    // =========================================================

    /**
     * Mails a bill to the vendor. Lists the billed units and, when defective
     * units were returned, a separate "returned to vendor" section.
     *
     * SYNCHRONOUS on purpose, same as the purchase order mail: on failure it
     * throws, so the caller never marks the bill as mailed. Must be called
     * inside a transaction (reads lazy bill items).
     */
    public void sendBillEmail(String toEmail, Bill bill) {

        ensureMailConfigured();

        Vendor vendor = bill.getVendor();

        StringBuilder body = new StringBuilder();

        body.append("Dear ").append(vendor.getContactPerson()).append(",\n\n")
            .append("Please find the bill for the stock we received against ")
            .append(bill.getPurchaseOrder().getPoNumber()).append(".\n\n")
            .append("Bill Number: ").append(bill.getBillNumber()).append("\n")
            .append("Bill Date: ").append(bill.getBillDate().format(DATE_FMT)).append("\n");

        if (bill.getDueDate() != null) {
            body.append("Due Date: ").append(bill.getDueDate().format(DATE_FMT)).append("\n");
        }

        body.append("\nItems billed:\n");

        int n = 1;

        for (BillItem item : bill.getItems()) {

            Product p = item.getProduct();

            body.append(n++).append(". ").append(p.getName());

            if (p.getSku() != null && !p.getSku().isBlank()) {
                body.append(" (SKU: ").append(p.getSku()).append(")");
            }

            body.append(" | Delivered: ").append(item.getReceivedQty())
                .append(" | Defective: ").append(item.getDefectiveQty())
                .append(" | Billed: ").append(item.getBilledQty())
                .append(" | Unit price: ").append(item.getUnitPrice().toPlainString())
                .append(" | Amount: ").append(item.getLineTotal().toPlainString())
                .append("\n");
        }

        body.append("\nSubtotal: ").append(bill.getSubtotal().toPlainString()).append("\n")
            .append("Tax (").append(bill.getTaxPercent().stripTrailingZeros().toPlainString())
            .append("%): ").append(bill.getTaxAmount().toPlainString()).append("\n")
            .append("Total payable: ").append(bill.getTotalAmount().toPlainString()).append("\n");

        boolean hasReturns = bill.getItems().stream()
                .anyMatch(i -> i.getDefectiveQty() > 0);

        if (hasReturns) {

            body.append("\nDefective units returned to you (not included in this bill):\n");

            int r = 1;

            for (BillItem item : bill.getItems()) {

                if (item.getDefectiveQty() <= 0) continue;

                Product p = item.getProduct();

                body.append(r++).append(". ").append(p.getName());

                if (p.getSku() != null && !p.getSku().isBlank()) {
                    body.append(" (SKU: ").append(p.getSku()).append(")");
                }

                body.append(" | Quantity: ").append(item.getDefectiveQty()).append("\n");
            }

            body.append("Value of returned units (excluding tax): ")
                .append(bill.getReturnAmount().toPlainString()).append("\n")
                .append("Please collect these units and send replacements.\n");
        }

        body.append("\nThanks,\nAmihive Team");

        String subject = "Bill " + bill.getBillNumber() + " - Amihive";

        try {

            deliver(toEmail, subject, body.toString());

            log.info("Bill email sent | bill={} | email={} | provider={}",
                    bill.getBillNumber(), maskEmail(toEmail),
                    resendApiKey.isEmpty() ? "SMTP" : "RESEND");

        } catch (Exception e) {

            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }

            log.error("Bill email failed | bill={} | email={} | rootCause={}",
                    bill.getBillNumber(), maskEmail(toEmail), rootCauseMessage(e), e);

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not send mail to vendor: " + rootCauseMessage(e));
        }
    }

    private void ensureMailConfigured() {

        if (resendApiKey.isEmpty() && fromAddress.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Mail is not configured. Set RESEND_API_KEY and MAIL_FROM "
                            + "(or MAIL_USERNAME and MAIL_PASSWORD for SMTP).");
        }
    }

    // =========================================================
    // PROVIDER SWITCH: Resend (HTTPS API) or SMTP
    // =========================================================

    private void deliver(String to, String subject, String text) throws Exception {

        if (!resendApiKey.isEmpty()) {

            if (resendFrom.isEmpty()) {
                throw new IllegalStateException(
                        "MAIL_FROM is not set (required when RESEND_API_KEY is used)");
            }

            String json = objectMapper.writeValueAsString(Map.of(
                    "from", resendFrom,
                    "to", List.of(to),
                    "subject", subject,
                    "text", text));

            // Same key on every retry, so Resend never sends the same mail twice.
            String idempotencyKey = UUID.randomUUID().toString();

            HttpRequest request = HttpRequest.newBuilder(URI.create(RESEND_URL))
                    .timeout(Duration.ofSeconds(20))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .header("User-Agent", "amihive-backend/1.0")
                    .header("Idempotency-Key", idempotencyKey)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = null;

            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

                try {

                    response = httpClient.send(
                            request, HttpResponse.BodyHandlers.ofString());
                    break;

                } catch (IOException e) {

                    if (attempt == MAX_ATTEMPTS) {
                        throw e;
                    }

                    log.warn("Resend connection error, retrying | attempt={} | cause={}",
                            attempt, rootCauseMessage(e));

                    Thread.sleep(300);
                }
            }

            if (response.statusCode() / 100 != 2) {
                throw new IllegalStateException(
                        "Resend API returned " + response.statusCode() + ": " + response.body());
            }

            return;
        }

        // ---- SMTP fallback (local dev / Gmail) ----

        SimpleMailMessage message = new SimpleMailMessage();

        if (!fromAddress.isEmpty()) {
            message.setFrom(fromAddress);
        }

        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        mailSender.send(message);
    }

    @PreDestroy
    public void shutdown() {

        mailExecutor.shutdown();
    }

    private String rootCauseMessage(Throwable t) {

        Throwable root = t;

        while (root.getCause() != null && root.getCause() != root) {
            root = root.getCause();
        }

        return root.getClass().getSimpleName() + ": " + root.getMessage();
    }

    private String maskEmail(String email) {

        if (email == null || email.isBlank()) {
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
}