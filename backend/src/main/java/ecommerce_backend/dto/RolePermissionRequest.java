package ecommerce_backend.dto;

public class RolePermissionRequest {

    private String module;
    private String accessLevel;

    public RolePermissionRequest() {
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