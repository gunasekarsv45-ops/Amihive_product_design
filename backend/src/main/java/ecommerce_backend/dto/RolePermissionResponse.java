package ecommerce_backend.dto;

public class RolePermissionResponse {

    private Long id;
    private String module;
    private String accessLevel;

    public RolePermissionResponse() {
    }

    public RolePermissionResponse(
            Long id,
            String module,
            String accessLevel) {

        this.id = id;
        this.module = module;
        this.accessLevel = accessLevel;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getModule() {
        return module;
    }

    public void setModule(String module) {
        this.module = module;
    }

    public String getAccessLevel() {
        return accessLevel;
    }

    public void setAccessLevel(String accessLevel) {
        this.accessLevel = accessLevel;
    }
}