package ecommerce_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class RoleResponse {

    private Long id;
    private String name;
    private String subtitle;
    private String type;
    private String description;
    private String status;
    private Long users;
    private LocalDateTime createdOn;
    private LocalDateTime lastUpdated;
    private String createdBy;
    private List<RolePermissionResponse> permissions;

    public RoleResponse() {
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

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getUsers() {
        return users;
    }

    public void setUsers(Long users) {
        this.users = users;
    }

    public LocalDateTime getCreatedOn() {
        return createdOn;
    }

    public void setCreatedOn(LocalDateTime createdOn) {
        this.createdOn = createdOn;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public List<RolePermissionResponse> getPermissions() {
        return permissions;
    }

    public void setPermissions(List<RolePermissionResponse> permissions) {
        this.permissions = permissions;
    }
}