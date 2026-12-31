package ecommerce_backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

import ecommerce_backend.entity.Size;

public class SizeRequest {

    @JsonAlias({"dimensionName", "sizeName"})
    private String name;

    private String description;

    @JsonAlias({"category", "group", "categoryGroupName"})
    private String categoryGroup;

    @JsonAlias({"skuCodeSuffix", "skuCode", "suffix"})
    private String skuSuffix;

    private String status;

    public SizeRequest() {
    }

    public Size toEntity() {

        Size size = new Size(name, description);
        size.setCategoryGroup(categoryGroup);
        size.setSkuSuffix(skuSuffix);
        size.setStatus(status);

        return size;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategoryGroup() {
        return categoryGroup;
    }

    public void setCategoryGroup(String categoryGroup) {
        this.categoryGroup = categoryGroup;
    }

    public String getSkuSuffix() {
        return skuSuffix;
    }

    public void setSkuSuffix(String skuSuffix) {
        this.skuSuffix = skuSuffix;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}