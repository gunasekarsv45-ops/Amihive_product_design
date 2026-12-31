package ecommerce_backend.dto;

public class VariantKpiResponse {

    private long totalVariantAttributes;
    private long colorSwatches;
    private long sizeSpecPresets;
    private long productsWithVariants;

    public VariantKpiResponse() {
    }

    public VariantKpiResponse(long colorSwatches, long sizeSpecPresets,
                              long productsWithVariants) {
        this.colorSwatches = colorSwatches;
        this.sizeSpecPresets = sizeSpecPresets;
        this.totalVariantAttributes = colorSwatches + sizeSpecPresets;
        this.productsWithVariants = productsWithVariants;
    }

    public long getTotalVariantAttributes() {
        return totalVariantAttributes;
    }

    public void setTotalVariantAttributes(long totalVariantAttributes) {
        this.totalVariantAttributes = totalVariantAttributes;
    }

    public long getColorSwatches() {
        return colorSwatches;
    }

    public void setColorSwatches(long colorSwatches) {
        this.colorSwatches = colorSwatches;
    }

    public long getSizeSpecPresets() {
        return sizeSpecPresets;
    }

    public void setSizeSpecPresets(long sizeSpecPresets) {
        this.sizeSpecPresets = sizeSpecPresets;
    }

    public long getProductsWithVariants() {
        return productsWithVariants;
    }

    public void setProductsWithVariants(long productsWithVariants) {
        this.productsWithVariants = productsWithVariants;
    }
}