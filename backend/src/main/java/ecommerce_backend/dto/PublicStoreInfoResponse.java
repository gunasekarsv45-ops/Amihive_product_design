package ecommerce_backend.dto;

public class PublicStoreInfoResponse {

    private String storeName;
    private String storeLogoUrl;
    private String faviconUrl;
    private String storeDescription;
    private String supportEmail;
    private String phoneNumber;
    private String businessAddress;
    private String storeUrl;

    private String currency;
    private String currencyCode;
    private String currencySymbol;
    private String timezone;
    private String dateFormat;
    private String timeFormat;
    private String defaultLanguage;
    private String country;

    private String storeMode;
    private Boolean maintenanceMode;
    private Boolean publicVisibility;
    private Boolean enableProductReviews;
    private Boolean enableGuestCheckout;
    private Boolean enableWishlist;

    private Boolean razorpayEnabled;
    private Boolean codEnabled;
    private Boolean stripeEnabled;

    private Double shippingRate;
    private Double freeShippingThreshold;
    private Double defaultTaxRate;
    private Boolean pricesIncludeTax;
    private Boolean gstInvoice;

    public PublicStoreInfoResponse() {
    }

    public PublicStoreInfoResponse(String storeName) {
        this.storeName = storeName;
    }

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getStoreLogoUrl() { return storeLogoUrl; }
    public void setStoreLogoUrl(String storeLogoUrl) { this.storeLogoUrl = storeLogoUrl; }

    public String getFaviconUrl() { return faviconUrl; }
    public void setFaviconUrl(String faviconUrl) { this.faviconUrl = faviconUrl; }

    public String getStoreDescription() { return storeDescription; }
    public void setStoreDescription(String storeDescription) { this.storeDescription = storeDescription; }

    public String getSupportEmail() { return supportEmail; }
    public void setSupportEmail(String supportEmail) { this.supportEmail = supportEmail; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getBusinessAddress() { return businessAddress; }
    public void setBusinessAddress(String businessAddress) { this.businessAddress = businessAddress; }

    public String getStoreUrl() { return storeUrl; }
    public void setStoreUrl(String storeUrl) { this.storeUrl = storeUrl; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getCurrencyCode() { return currencyCode; }
    public void setCurrencyCode(String currencyCode) { this.currencyCode = currencyCode; }

    public String getCurrencySymbol() { return currencySymbol; }
    public void setCurrencySymbol(String currencySymbol) { this.currencySymbol = currencySymbol; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public String getDateFormat() { return dateFormat; }
    public void setDateFormat(String dateFormat) { this.dateFormat = dateFormat; }

    public String getTimeFormat() { return timeFormat; }
    public void setTimeFormat(String timeFormat) { this.timeFormat = timeFormat; }

    public String getDefaultLanguage() { return defaultLanguage; }
    public void setDefaultLanguage(String defaultLanguage) { this.defaultLanguage = defaultLanguage; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getStoreMode() { return storeMode; }
    public void setStoreMode(String storeMode) { this.storeMode = storeMode; }

    public Boolean getMaintenanceMode() { return maintenanceMode; }
    public void setMaintenanceMode(Boolean maintenanceMode) { this.maintenanceMode = maintenanceMode; }

    public Boolean getPublicVisibility() { return publicVisibility; }
    public void setPublicVisibility(Boolean publicVisibility) { this.publicVisibility = publicVisibility; }

    public Boolean getEnableProductReviews() { return enableProductReviews; }
    public void setEnableProductReviews(Boolean enableProductReviews) { this.enableProductReviews = enableProductReviews; }

    public Boolean getEnableGuestCheckout() { return enableGuestCheckout; }
    public void setEnableGuestCheckout(Boolean enableGuestCheckout) { this.enableGuestCheckout = enableGuestCheckout; }

    public Boolean getEnableWishlist() { return enableWishlist; }
    public void setEnableWishlist(Boolean enableWishlist) { this.enableWishlist = enableWishlist; }

    public Boolean getRazorpayEnabled() { return razorpayEnabled; }
    public void setRazorpayEnabled(Boolean razorpayEnabled) { this.razorpayEnabled = razorpayEnabled; }

    public Boolean getCodEnabled() { return codEnabled; }
    public void setCodEnabled(Boolean codEnabled) { this.codEnabled = codEnabled; }

    public Boolean getStripeEnabled() { return stripeEnabled; }
    public void setStripeEnabled(Boolean stripeEnabled) { this.stripeEnabled = stripeEnabled; }

    public Double getShippingRate() { return shippingRate; }
    public void setShippingRate(Double shippingRate) { this.shippingRate = shippingRate; }

    public Double getFreeShippingThreshold() { return freeShippingThreshold; }
    public void setFreeShippingThreshold(Double freeShippingThreshold) { this.freeShippingThreshold = freeShippingThreshold; }

    public Double getDefaultTaxRate() { return defaultTaxRate; }
    public void setDefaultTaxRate(Double defaultTaxRate) { this.defaultTaxRate = defaultTaxRate; }

    public Boolean getPricesIncludeTax() { return pricesIncludeTax; }
    public void setPricesIncludeTax(Boolean pricesIncludeTax) { this.pricesIncludeTax = pricesIncludeTax; }

    public Boolean getGstInvoice() { return gstInvoice; }
    public void setGstInvoice(Boolean gstInvoice) { this.gstInvoice = gstInvoice; }
}