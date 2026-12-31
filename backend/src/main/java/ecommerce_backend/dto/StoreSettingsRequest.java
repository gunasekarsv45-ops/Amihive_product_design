package ecommerce_backend.dto;

public class StoreSettingsRequest {

    private String storeName;
    private String supportEmail;
    private String phoneNumber;
    private String businessType;

    private String currency;
    private String timezone;
    private String dateFormat;
    private String timeFormat;

    private String storeDescription;

    private String storeLogoUrl;
    private String faviconUrl;

    private String storeUrl;
    private String businessAddress;
    private String gstNumber;

    private String storeMode;

    private Boolean maintenanceMode;
    private Boolean publicVisibility;
    private Boolean enableProductReviews;
    private Boolean enableGuestCheckout;
    private Boolean enableWishlist;

    private String defaultLanguage;
    private String country;

    private Boolean razorpayEnabled;
    private Boolean codEnabled;
    private Boolean stripeEnabled;
    private Boolean autoRefunds;

    private Double shippingRate;
    private Double freeShippingThreshold;
    private Boolean shiprocketEnabled;
    private Boolean delhiveryEnabled;

    private Double defaultTaxRate;
    private Boolean pricesIncludeTax;
    private Boolean gstInvoice;

    private Boolean orderEmail;
    private Boolean promoEmail;
    private Boolean pushNotifications;

    private Boolean twoFactor;
    private String sessionTimeout;

    private Boolean allowAdminInvites;

    private Boolean razorpayIntegration;
    private Boolean shiprocketIntegration;
    private Boolean gaIntegration;

    public StoreSettingsRequest() {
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

    public Boolean getPublicVisibility() {
        return publicVisibility;
    }

    public void setPublicVisibility(Boolean publicVisibility) {
        this.publicVisibility = publicVisibility;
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
}