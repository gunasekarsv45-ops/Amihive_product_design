package ecommerce_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "store_settings")
public class StoreSettings {

    @Id
    private Long id = 1L;

    // General
    private String storeName;
    private String supportEmail;
    private String phoneNumber;
    private String businessType;

    private String currency;
    private String timezone;
    private String dateFormat;
    private String timeFormat;

    private String storeDescription;

    private String storeLogoUrl = "/store-logo.svg";
    private String faviconUrl = "/favicon.svg";

    // Business details
    private String storeUrl;

    @Column(length = 500)
    private String businessAddress;

    private String gstNumber;

    // Store status
    private String storeMode = "LIVE";

    private Boolean maintenanceMode = false;
    private Boolean publicVisibility = true;
    private Boolean enableProductReviews = true;
    private Boolean enableGuestCheckout = true;
    private Boolean enableWishlist = true;

    // Localization
    private String defaultLanguage;
    private String country;

    // Payments
    private Boolean razorpayEnabled = true;
    private Boolean codEnabled = true;
    private Boolean stripeEnabled = false;
    private Boolean autoRefunds = true;

    // Shipping
    private Double shippingRate = 99.0;
    private Double freeShippingThreshold = 999.0;
    private Boolean shiprocketEnabled = true;
    private Boolean delhiveryEnabled = false;

    // Tax
    private Double defaultTaxRate = 18.0;
    private Boolean pricesIncludeTax = true;
    private Boolean gstInvoice = true;

    // Notifications
    private Boolean orderEmail = true;
    private Boolean promoEmail = true;
    private Boolean pushNotifications = true;

    // Security
    private Boolean twoFactor = true;
    private String sessionTimeout = "30 minutes";

    // Users & Roles
    private Boolean allowAdminInvites = true;

    // Integrations
    private Boolean razorpayIntegration = true;
    private Boolean shiprocketIntegration = true;
    private Boolean gaIntegration = true;

    // Audit
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String updatedBy;

    public StoreSettings() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStoreName() {
        return storeName;
    }

    public void setStoreName(String storeName) {
        this.storeName = storeName;
    }

    public String getSupportEmail() {
        return supportEmail;
    }

    public void setSupportEmail(String supportEmail) {
        this.supportEmail = supportEmail;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getBusinessType() {
        return businessType;
    }

    public void setBusinessType(String businessType) {
        this.businessType = businessType;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public String getDateFormat() {
        return dateFormat;
    }

    public void setDateFormat(String dateFormat) {
        this.dateFormat = dateFormat;
    }

    public String getTimeFormat() {
        return timeFormat;
    }

    public void setTimeFormat(String timeFormat) {
        this.timeFormat = timeFormat;
    }

    public String getStoreDescription() {
        return storeDescription;
    }

    public void setStoreDescription(String storeDescription) {
        this.storeDescription = storeDescription;
    }

    public String getStoreLogoUrl() {
        return storeLogoUrl;
    }

    public void setStoreLogoUrl(String storeLogoUrl) {
        this.storeLogoUrl = storeLogoUrl;
    }

    public String getFaviconUrl() {
        return faviconUrl;
    }

    public void setFaviconUrl(String faviconUrl) {
        this.faviconUrl = faviconUrl;
    }

    public String getStoreUrl() {
        return storeUrl;
    }

    public void setStoreUrl(String storeUrl) {
        this.storeUrl = storeUrl;
    }

    public String getBusinessAddress() {
        return businessAddress;
    }

    public void setBusinessAddress(String businessAddress) {
        this.businessAddress = businessAddress;
    }

    public String getGstNumber() {
        return gstNumber;
    }

    public void setGstNumber(String gstNumber) {
        this.gstNumber = gstNumber;
    }

    public String getStoreMode() {
        return storeMode;
    }

    public void setStoreMode(String storeMode) {
        this.storeMode = storeMode;
    }

    public Boolean getMaintenanceMode() {
        return maintenanceMode;
    }

    public void setMaintenanceMode(Boolean maintenanceMode) {
        this.maintenanceMode = maintenanceMode;
    }

    public void setPublicVisibility(Boolean publicVisibility) {
        this.publicVisibility = publicVisibility;
    }

    public Boolean getPublicVisibility() {
        return publicVisibility;
    }

    public Boolean getEnableProductReviews() {
        return enableProductReviews;
    }

    public void setEnableProductReviews(Boolean enableProductReviews) {
        this.enableProductReviews = enableProductReviews;
    }

    public Boolean getEnableGuestCheckout() {
        return enableGuestCheckout;
    }

    public void setEnableGuestCheckout(Boolean enableGuestCheckout) {
        this.enableGuestCheckout = enableGuestCheckout;
    }

    public Boolean getEnableWishlist() {
        return enableWishlist;
    }

    public void setEnableWishlist(Boolean enableWishlist) {
        this.enableWishlist = enableWishlist;
    }

    public String getDefaultLanguage() {
        return defaultLanguage;
    }

    public void setDefaultLanguage(String defaultLanguage) {
        this.defaultLanguage = defaultLanguage;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public Boolean getRazorpayEnabled() {
        return razorpayEnabled;
    }

    public void setRazorpayEnabled(Boolean razorpayEnabled) {
        this.razorpayEnabled = razorpayEnabled;
    }

    public Boolean getCodEnabled() {
        return codEnabled;
    }

    public void setCodEnabled(Boolean codEnabled) {
        this.codEnabled = codEnabled;
    }

    public Boolean getStripeEnabled() {
        return stripeEnabled;
    }

    public void setStripeEnabled(Boolean stripeEnabled) {
        this.stripeEnabled = stripeEnabled;
    }

    public Boolean getAutoRefunds() {
        return autoRefunds;
    }

    public void setAutoRefunds(Boolean autoRefunds) {
        this.autoRefunds = autoRefunds;
    }

    public Double getShippingRate() {
        return shippingRate;
    }

    public void setShippingRate(Double shippingRate) {
        this.shippingRate = shippingRate;
    }

    public Double getFreeShippingThreshold() {
        return freeShippingThreshold;
    }

    public void setFreeShippingThreshold(Double freeShippingThreshold) {
        this.freeShippingThreshold = freeShippingThreshold;
    }

    public Boolean getShiprocketEnabled() {
        return shiprocketEnabled;
    }

    public void setShiprocketEnabled(Boolean shiprocketEnabled) {
        this.shiprocketEnabled = shiprocketEnabled;
    }

    public Boolean getDelhiveryEnabled() {
        return delhiveryEnabled;
    }

    public void setDelhiveryEnabled(Boolean delhiveryEnabled) {
        this.delhiveryEnabled = delhiveryEnabled;
    }

    public Double getDefaultTaxRate() {
        return defaultTaxRate;
    }

    public void setDefaultTaxRate(Double defaultTaxRate) {
        this.defaultTaxRate = defaultTaxRate;
    }

    public Boolean getPricesIncludeTax() {
        return pricesIncludeTax;
    }

    public void setPricesIncludeTax(Boolean pricesIncludeTax) {
        this.pricesIncludeTax = pricesIncludeTax;
    }

    public Boolean getGstInvoice() {
        return gstInvoice;
    }

    public void setGstInvoice(Boolean gstInvoice) {
        this.gstInvoice = gstInvoice;
    }

    public Boolean getOrderEmail() {
        return orderEmail;
    }

    public void setOrderEmail(Boolean orderEmail) {
        this.orderEmail = orderEmail;
    }

    public Boolean getPromoEmail() {
        return promoEmail;
    }

    public void setPromoEmail(Boolean promoEmail) {
        this.promoEmail = promoEmail;
    }

    public Boolean getPushNotifications() {
        return pushNotifications;
    }

    public void setPushNotifications(Boolean pushNotifications) {
        this.pushNotifications = pushNotifications;
    }

    public Boolean getTwoFactor() {
        return twoFactor;
    }

    public void setTwoFactor(Boolean twoFactor) {
        this.twoFactor = twoFactor;
    }

    public String getSessionTimeout() {
        return sessionTimeout;
    }

    public void setSessionTimeout(String sessionTimeout) {
        this.sessionTimeout = sessionTimeout;
    }

    public Boolean getAllowAdminInvites() {
        return allowAdminInvites;
    }

    public void setAllowAdminInvites(Boolean allowAdminInvites) {
        this.allowAdminInvites = allowAdminInvites;
    }

    public Boolean getRazorpayIntegration() {
        return razorpayIntegration;
    }

    public void setRazorpayIntegration(Boolean razorpayIntegration) {
        this.razorpayIntegration = razorpayIntegration;
    }

    public Boolean getShiprocketIntegration() {
        return shiprocketIntegration;
    }

    public void setShiprocketIntegration(Boolean shiprocketIntegration) {
        this.shiprocketIntegration = shiprocketIntegration;
    }

    public Boolean getGaIntegration() {
        return gaIntegration;
    }

    public void setGaIntegration(Boolean gaIntegration) {
        this.gaIntegration = gaIntegration;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getUpdatedBy() {
        return updatedBy;
    }

    public void setUpdatedBy(String updatedBy) {
        this.updatedBy = updatedBy;
    }
}