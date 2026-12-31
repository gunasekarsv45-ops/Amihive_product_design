package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.PublicStoreInfoResponse;
import ecommerce_backend.dto.StoreSettingsRequest;
import ecommerce_backend.dto.StoreSettingsResponse;
import ecommerce_backend.entity.StoreSettings;
import ecommerce_backend.repository.StoreSettingsRepository;

@Service
public class StoreSettingsService {

    private static final Long SETTINGS_ID = 1L;

    private static final String FALLBACK_NAME = "Amihive";
    private static final String DEFAULT_LOGO = "/store-logo.svg";
    private static final String DEFAULT_FAVICON = "/favicon.svg";

    private static final Set<String> STORE_MODES = Set.of("LIVE", "STAGING", "PRIVATE");

    private static final Pattern EMAIL =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE =
            Pattern.compile("^[0-9+()\\-\\s]{7,20}$");
    private static final Pattern GSTIN =
            Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$");
    private static final Pattern SESSION =
            Pattern.compile("^\\d{1,3} (minute|minutes|hour|hours)$");
    private static final Pattern STORE_URL =
            Pattern.compile("^(https?://)?[A-Za-z0-9.-]+\\.[A-Za-z]{2,}(:\\d+)?(/\\S*)?$");
    private static final Pattern CURRENCY =
            Pattern.compile("^([A-Za-z]{3})\\s*\\((.+?)\\)");

    private final StoreSettingsRepository storeSettingsRepository;

    public StoreSettingsService(StoreSettingsRepository storeSettingsRepository) {
        this.storeSettingsRepository = storeSettingsRepository;
    }

    // ───────────── READ ─────────────

    @Transactional
    public StoreSettingsResponse getSettings() {
        return mapToResponse(load());
    }

    /*
     * Customer-safe subset of the settings. Never exposes admin, security
     * or integration flags. If no settings row exists yet, nothing is
     * created; the storefront just gets safe defaults.
     */
    public PublicStoreInfoResponse getPublicInfo() {

        StoreSettings s = storeSettingsRepository.findById(SETTINGS_ID)
                .orElseGet(StoreSettings::new);

        String name = s.getStoreName() == null || s.getStoreName().isBlank()
                ? FALLBACK_NAME
                : s.getStoreName().trim();

        PublicStoreInfoResponse r = new PublicStoreInfoResponse(name);

        r.setStoreLogoUrl(orDefault(s.getStoreLogoUrl(), DEFAULT_LOGO));
        r.setFaviconUrl(orDefault(s.getFaviconUrl(), DEFAULT_FAVICON));
        r.setStoreDescription(s.getStoreDescription());
        r.setSupportEmail(s.getSupportEmail());
        r.setPhoneNumber(s.getPhoneNumber());
        r.setBusinessAddress(s.getBusinessAddress());
        r.setStoreUrl(s.getStoreUrl());

        String currency = s.getCurrency() == null ? "" : s.getCurrency().trim();
        Matcher m = CURRENCY.matcher(currency);
        boolean parsed = m.find();

        r.setCurrency(currency.isEmpty() ? null : currency);
        r.setCurrencyCode(parsed ? m.group(1).toUpperCase() : "INR");
        r.setCurrencySymbol(parsed ? m.group(2).trim() : "₹");

        r.setTimezone(s.getTimezone());
        r.setDateFormat(s.getDateFormat());
        r.setTimeFormat(s.getTimeFormat());
        r.setDefaultLanguage(s.getDefaultLanguage());
        r.setCountry(s.getCountry());

        r.setStoreMode(s.getStoreMode());
        r.setMaintenanceMode(Boolean.TRUE.equals(s.getMaintenanceMode()));
        r.setPublicVisibility(!Boolean.FALSE.equals(s.getPublicVisibility()));
        r.setEnableProductReviews(!Boolean.FALSE.equals(s.getEnableProductReviews()));
        r.setEnableGuestCheckout(!Boolean.FALSE.equals(s.getEnableGuestCheckout()));
        r.setEnableWishlist(!Boolean.FALSE.equals(s.getEnableWishlist()));

        r.setRazorpayEnabled(!Boolean.FALSE.equals(s.getRazorpayEnabled()));
        r.setCodEnabled(!Boolean.FALSE.equals(s.getCodEnabled()));
        r.setStripeEnabled(Boolean.TRUE.equals(s.getStripeEnabled()));

        r.setShippingRate(s.getShippingRate());
        r.setFreeShippingThreshold(s.getFreeShippingThreshold());
        r.setDefaultTaxRate(s.getDefaultTaxRate());
        r.setPricesIncludeTax(!Boolean.FALSE.equals(s.getPricesIncludeTax()));
        r.setGstInvoice(!Boolean.FALSE.equals(s.getGstInvoice()));

        return r;
    }

    // ───────────── UPDATE ─────────────

    @Transactional
    public StoreSettingsResponse updateSettings(StoreSettingsRequest request) {
        return updateSettings(request, null);
    }

    @Transactional
    public StoreSettingsResponse updateSettings(StoreSettingsRequest request, String updatedBy) {

        StoreSettings settings = load();

        applyGeneral(settings, request);
        applyStore(settings, request);
        applyPayments(settings, request);
        applyShippingAndTax(settings, request);
        applyOthers(settings, request);

        settings.setUpdatedAt(LocalDateTime.now());
        if (updatedBy != null && !updatedBy.isBlank()) {
            settings.setUpdatedBy(updatedBy);
        }

        return mapToResponse(storeSettingsRepository.save(settings));
    }

    private void applyGeneral(StoreSettings s, StoreSettingsRequest r) {

        if (r.getStoreName() != null) {
            s.setStoreName(requiredText(r.getStoreName(), "Store name", 100));
        }

        if (r.getSupportEmail() != null) {
            String v = r.getSupportEmail().trim();
            if (v.isEmpty() || v.length() > 150 || !EMAIL.matcher(v).matches()) {
                throw bad("Enter a valid support email address");
            }
            s.setSupportEmail(v);
        }

        if (r.getPhoneNumber() != null) {
            String v = r.getPhoneNumber().trim();
            if (!v.isEmpty() && !PHONE.matcher(v).matches()) {
                throw bad("Enter a valid phone number (digits, +, spaces, brackets and dashes only)");
            }
            s.setPhoneNumber(v);
        }

        if (r.getBusinessType() != null)
            s.setBusinessType(requiredText(r.getBusinessType(), "Business type", 100));

        if (r.getCurrency() != null)
            s.setCurrency(requiredText(r.getCurrency(), "Currency", 100));

        if (r.getTimezone() != null)
            s.setTimezone(requiredText(r.getTimezone(), "Timezone", 100));

        if (r.getDateFormat() != null)
            s.setDateFormat(requiredText(r.getDateFormat(), "Date format", 100));

        if (r.getTimeFormat() != null)
            s.setTimeFormat(requiredText(r.getTimeFormat(), "Time format", 100));

        if (r.getStoreDescription() != null) {
            String v = r.getStoreDescription().trim();
            if (v.length() > 255) {
                throw bad("Store description must be 255 characters or less");
            }
            s.setStoreDescription(v);
        }

        if (r.getStoreLogoUrl() != null)
            s.setStoreLogoUrl(imageUrl(r.getStoreLogoUrl(), "Store logo"));

        if (r.getFaviconUrl() != null)
            s.setFaviconUrl(imageUrl(r.getFaviconUrl(), "Favicon"));

        if (r.getStoreUrl() != null) {
            String v = r.getStoreUrl().trim();
            if (v.isEmpty()) {
                s.setStoreUrl(null);
            } else {
                if (v.length() > 200 || !STORE_URL.matcher(v).matches()) {
                    throw bad("Enter a valid store URL (for example https://amihive.com)");
                }
                s.setStoreUrl(v);
            }
        }

        if (r.getBusinessAddress() != null) {
            String v = r.getBusinessAddress().trim();
            if (v.length() > 500) {
                throw bad("Business address must be 500 characters or less");
            }
            s.setBusinessAddress(v.isEmpty() ? null : v);
        }

        if (r.getGstNumber() != null) {
            String v = r.getGstNumber().trim().toUpperCase();
            if (v.isEmpty()) {
                s.setGstNumber(null);
            } else {
                if (!GSTIN.matcher(v).matches()) {
                    throw bad("Enter a valid 15-character GSTIN");
                }
                s.setGstNumber(v);
            }
        }
    }

    private void applyStore(StoreSettings s, StoreSettingsRequest r) {

        if (r.getStoreMode() != null) {
            String mode = r.getStoreMode().trim().toUpperCase();
            if (!STORE_MODES.contains(mode)) {
                throw bad("Store mode must be one of LIVE, STAGING, PRIVATE");
            }
            s.setStoreMode(mode);
        }

        if (r.getMaintenanceMode() != null)
            s.setMaintenanceMode(r.getMaintenanceMode());

        if (r.getPublicVisibility() != null)
            s.setPublicVisibility(r.getPublicVisibility());

        if (r.getEnableProductReviews() != null)
            s.setEnableProductReviews(r.getEnableProductReviews());

        if (r.getEnableGuestCheckout() != null)
            s.setEnableGuestCheckout(r.getEnableGuestCheckout());

        if (r.getEnableWishlist() != null)
            s.setEnableWishlist(r.getEnableWishlist());

        if (r.getDefaultLanguage() != null)
            s.setDefaultLanguage(requiredText(r.getDefaultLanguage(), "Default language", 100));

        if (r.getCountry() != null)
            s.setCountry(requiredText(r.getCountry(), "Country", 100));
    }

    private void applyPayments(StoreSettings s, StoreSettingsRequest r) {

        if (r.getRazorpayEnabled() != null)
            s.setRazorpayEnabled(r.getRazorpayEnabled());

        if (r.getCodEnabled() != null)
            s.setCodEnabled(r.getCodEnabled());

        if (r.getStripeEnabled() != null)
            s.setStripeEnabled(r.getStripeEnabled());

        if (r.getAutoRefunds() != null)
            s.setAutoRefunds(r.getAutoRefunds());

        boolean paymentTouched = r.getRazorpayEnabled() != null
                || r.getCodEnabled() != null
                || r.getStripeEnabled() != null;

        if (paymentTouched
                && !Boolean.TRUE.equals(s.getRazorpayEnabled())
                && !Boolean.TRUE.equals(s.getCodEnabled())
                && !Boolean.TRUE.equals(s.getStripeEnabled())) {
            throw bad("At least one payment method must stay enabled");
        }
    }

    private void applyShippingAndTax(StoreSettings s, StoreSettingsRequest r) {

        if (r.getShippingRate() != null)
            s.setShippingRate(amount(r.getShippingRate(), "Shipping rate", 0, 100000));

        if (r.getFreeShippingThreshold() != null)
            s.setFreeShippingThreshold(
                    amount(r.getFreeShippingThreshold(), "Free shipping threshold", 0, 10000000));

        if (r.getShiprocketEnabled() != null)
            s.setShiprocketEnabled(r.getShiprocketEnabled());

        if (r.getDelhiveryEnabled() != null)
            s.setDelhiveryEnabled(r.getDelhiveryEnabled());

        if (r.getDefaultTaxRate() != null)
            s.setDefaultTaxRate(amount(r.getDefaultTaxRate(), "Default tax rate", 0, 100));

        if (r.getPricesIncludeTax() != null)
            s.setPricesIncludeTax(r.getPricesIncludeTax());

        if (r.getGstInvoice() != null)
            s.setGstInvoice(r.getGstInvoice());
    }

    private void applyOthers(StoreSettings s, StoreSettingsRequest r) {

        // Notifications
        if (r.getOrderEmail() != null)
            s.setOrderEmail(r.getOrderEmail());

        if (r.getPromoEmail() != null)
            s.setPromoEmail(r.getPromoEmail());

        if (r.getPushNotifications() != null)
            s.setPushNotifications(r.getPushNotifications());

        // Security
        if (r.getTwoFactor() != null)
            s.setTwoFactor(r.getTwoFactor());

        if (r.getSessionTimeout() != null) {
            String v = r.getSessionTimeout().trim();
            if (!SESSION.matcher(v).matches()) {
                throw bad("Session timeout must look like '30 minutes' or '1 hour'");
            }
            s.setSessionTimeout(v);
        }

        // Users
        if (r.getAllowAdminInvites() != null)
            s.setAllowAdminInvites(r.getAllowAdminInvites());

        // Integrations
        if (r.getRazorpayIntegration() != null)
            s.setRazorpayIntegration(r.getRazorpayIntegration());

        if (r.getShiprocketIntegration() != null)
            s.setShiprocketIntegration(r.getShiprocketIntegration());

        if (r.getGaIntegration() != null)
            s.setGaIntegration(r.getGaIntegration());
    }

    // ───────────── HELPERS ─────────────

    private StoreSettings load() {

        StoreSettings settings = storeSettingsRepository.findById(SETTINGS_ID)
                .orElseGet(this::createDefaultSettings);

        boolean changed = false;

        if (settings.getCreatedAt() == null) {
            settings.setCreatedAt(LocalDateTime.now());
            changed = true;
        }

        // Old rows created before these columns existed have NULL values.
        // Backfill them once so the toggles show correctly.
        if (backfillNullDefaults(settings)) {
            changed = true;
        }

        if (changed) {
            settings = storeSettingsRepository.save(settings);
        }

        return settings;
    }

    private boolean backfillNullDefaults(StoreSettings s) {

        boolean changed = false;

        if (s.getOrderEmail() == null) {
            s.setOrderEmail(true);
            changed = true;
        }
        if (s.getPromoEmail() == null) {
            s.setPromoEmail(true);
            changed = true;
        }
        if (s.getPushNotifications() == null) {
            s.setPushNotifications(true);
            changed = true;
        }
        if (s.getRazorpayIntegration() == null) {
            s.setRazorpayIntegration(true);
            changed = true;
        }
        if (s.getShiprocketIntegration() == null) {
            s.setShiprocketIntegration(true);
            changed = true;
        }
        if (s.getGaIntegration() == null) {
            s.setGaIntegration(true);
            changed = true;
        }

        return changed;
    }

    private boolean flag(Boolean value, boolean fallback) {
        return value == null ? fallback : value;
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private String requiredText(String value, String label, int max) {
        String v = value == null ? "" : value.trim();
        if (v.isEmpty()) {
            throw bad(label + " cannot be empty");
        }
        if (v.length() > max) {
            throw bad(label + " must be " + max + " characters or less");
        }
        return v;
    }

    private String imageUrl(String value, String label) {
        String v = value == null ? "" : value.trim();
        if (v.isEmpty()) {
            return null; // falls back to the default image
        }
        if (v.toLowerCase().startsWith("data:")) {
            throw bad(label + " must be an uploaded image URL, not inline base64 data");
        }
        if (v.length() > 255) {
            throw bad(label + " URL must be 255 characters or less");
        }
        return v;
    }

    private Double amount(Double value, String label, double min, double max) {
        if (value.isNaN() || value.isInfinite() || value < min || value > max) {
            throw bad(String.format("%s must be between %.0f and %.0f", label, min, max));
        }
        return value;
    }

    private String orDefault(String value, String fallback) {
        return value != null && !value.isBlank() ? value : fallback;
    }

    private StoreSettings createDefaultSettings() {

        StoreSettings settings = new StoreSettings();

        settings.setId(SETTINGS_ID);

        settings.setStoreName("AMIHIVE Store");
        settings.setSupportEmail("support@amihive.com");
        settings.setPhoneNumber("+91 98765 43210");
        settings.setBusinessType("Private Limited Company");

        settings.setCurrency("INR (₹) – Indian Rupee");
        settings.setTimezone("(GMT+05:30) Asia/Kolkata");
        settings.setDateFormat("May 18, 2025");
        settings.setTimeFormat("12 Hour (02:30 PM)");

        settings.setStoreLogoUrl("/store-logo.svg");
        settings.setFaviconUrl("/favicon.svg");

        settings.setStoreDescription(
                "AMIHIVE is your one-stop destination for premium quality products across fashion, accessories, home & living, and more."
        );

        settings.setStoreMode("LIVE");

        settings.setMaintenanceMode(false);
        settings.setPublicVisibility(true);
        settings.setEnableProductReviews(true);
        settings.setEnableGuestCheckout(true);
        settings.setEnableWishlist(true);

        settings.setDefaultLanguage("English");
        settings.setCountry("India");

        settings.setRazorpayEnabled(true);
        settings.setCodEnabled(true);
        settings.setStripeEnabled(false);
        settings.setAutoRefunds(true);

        settings.setShippingRate(99.0);
        settings.setFreeShippingThreshold(999.0);
        settings.setShiprocketEnabled(true);
        settings.setDelhiveryEnabled(false);

        settings.setDefaultTaxRate(18.0);
        settings.setPricesIncludeTax(true);
        settings.setGstInvoice(true);

        settings.setOrderEmail(true);
        settings.setPromoEmail(true);
        settings.setPushNotifications(true);

        settings.setTwoFactor(true);
        settings.setSessionTimeout("30 minutes");

        settings.setAllowAdminInvites(true);

        settings.setRazorpayIntegration(true);
        settings.setShiprocketIntegration(true);
        settings.setGaIntegration(true);

        settings.setCreatedAt(LocalDateTime.now());

        return storeSettingsRepository.save(settings);
    }

    private StoreSettingsResponse mapToResponse(StoreSettings settings) {

        StoreSettingsResponse response =
                new StoreSettingsResponse(settings.getId());

        response.setStoreName(settings.getStoreName());
        response.setSupportEmail(settings.getSupportEmail());
        response.setPhoneNumber(settings.getPhoneNumber());
        response.setBusinessType(settings.getBusinessType());

        response.setCurrency(settings.getCurrency());
        response.setTimezone(settings.getTimezone());
        response.setDateFormat(settings.getDateFormat());
        response.setTimeFormat(settings.getTimeFormat());

        response.setStoreDescription(settings.getStoreDescription());
        response.setStoreLogoUrl(orDefault(settings.getStoreLogoUrl(), DEFAULT_LOGO));
        response.setFaviconUrl(orDefault(settings.getFaviconUrl(), DEFAULT_FAVICON));

        response.setStoreUrl(settings.getStoreUrl());
        response.setBusinessAddress(settings.getBusinessAddress());
        response.setGstNumber(settings.getGstNumber());

        response.setStoreMode(settings.getStoreMode());

        response.setMaintenanceMode(settings.getMaintenanceMode());
        response.setPublicVisibility(settings.getPublicVisibility());
        response.setEnableProductReviews(settings.getEnableProductReviews());
        response.setEnableGuestCheckout(settings.getEnableGuestCheckout());
        response.setEnableWishlist(settings.getEnableWishlist());

        response.setDefaultLanguage(settings.getDefaultLanguage());
        response.setCountry(settings.getCountry());

        response.setRazorpayEnabled(settings.getRazorpayEnabled());
        response.setCodEnabled(settings.getCodEnabled());
        response.setStripeEnabled(settings.getStripeEnabled());
        response.setAutoRefunds(settings.getAutoRefunds());

        response.setShippingRate(settings.getShippingRate());
        response.setFreeShippingThreshold(settings.getFreeShippingThreshold());
        response.setShiprocketEnabled(settings.getShiprocketEnabled());
        response.setDelhiveryEnabled(settings.getDelhiveryEnabled());

        response.setDefaultTaxRate(settings.getDefaultTaxRate());
        response.setPricesIncludeTax(settings.getPricesIncludeTax());
        response.setGstInvoice(settings.getGstInvoice());

        response.setOrderEmail(flag(settings.getOrderEmail(), true));
        response.setPromoEmail(flag(settings.getPromoEmail(), true));
        response.setPushNotifications(flag(settings.getPushNotifications(), true));

        response.setTwoFactor(settings.getTwoFactor());
        response.setSessionTimeout(settings.getSessionTimeout());

        response.setAllowAdminInvites(settings.getAllowAdminInvites());

        response.setRazorpayIntegration(flag(settings.getRazorpayIntegration(), true));
        response.setShiprocketIntegration(flag(settings.getShiprocketIntegration(), true));
        response.setGaIntegration(flag(settings.getGaIntegration(), true));

        response.setCreatedAt(settings.getCreatedAt());
        response.setUpdatedAt(settings.getUpdatedAt());
        response.setUpdatedBy(settings.getUpdatedBy());

        return response;
    }
}