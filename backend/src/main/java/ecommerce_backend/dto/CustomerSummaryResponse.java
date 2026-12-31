package ecommerce_backend.dto;

public class CustomerSummaryResponse {

    private Long id;
    private String name;
    private String email;
    private Long orderCount;

    public CustomerSummaryResponse() {
    }

    public CustomerSummaryResponse(Long id, String name, String email, Long orderCount) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.orderCount = orderCount;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Long getOrderCount() {
        return orderCount;
    }

    public void setOrderCount(Long orderCount) {
        this.orderCount = orderCount;
    }
}