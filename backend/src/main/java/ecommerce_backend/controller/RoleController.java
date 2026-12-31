package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.RolePermissionRequest;
import ecommerce_backend.dto.RoleRequest;
import ecommerce_backend.dto.RoleResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.RoleService;

@RestController
@RequestMapping("/api/admin/roles")
@CrossOrigin(
        origins = {
                "http://localhost:3000",
                "http://localhost:5173"
        }
)
public class RoleController {

    private final RoleService roleService;
    private final AdminAuthorizationService adminAuthorizationService;

    public RoleController(
            RoleService roleService,
            AdminAuthorizationService adminAuthorizationService) {

        this.roleService = roleService;
        this.adminAuthorizationService =
                adminAuthorizationService;
    }

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService.isAdmin(
                authentication)) {

            return ResponseEntity.status(403)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Admin access required",
                                    null,
                                    "FORBIDDEN"
                            )
                    );
        }

        return null;
    }

    @GetMapping
    public ResponseEntity<?> getAllRoles(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<RoleResponse> roles =
                roleService.getAllRoles(
                        search,
                        type,
                        status
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Roles retrieved successfully",
                        roles,
                        null
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRoleById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<RoleResponse> role =
                roleService.getRoleById(id);

        if (role.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Role not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Role retrieved successfully",
                        role.get(),
                        null
                )
        );
    }

    @PostMapping
    public ResponseEntity<?> createRole(
            @RequestBody RoleRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            String createdBy =
                    authentication.getName();

            RoleResponse created =
                    roleService.createRole(
                            request,
                            createdBy
                    );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Role created successfully",
                            created,
                            null
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    e.getMessage(),
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateRole(
            @PathVariable Long id,
            @RequestBody RoleRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            Optional<RoleResponse> updated =
                    roleService.updateRole(
                            id,
                            request
                    );

            if (updated.isEmpty()) {
                return ResponseEntity.status(404)
                        .body(
                                new ApiResponse<>(
                                        false,
                                        "Role not found",
                                        null,
                                        "NOT_FOUND"
                                )
                        );
            }

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Role updated successfully",
                            updated.get(),
                            null
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    e.getMessage(),
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }
    }

    @PutMapping("/{id}/permissions")
    public ResponseEntity<?> updatePermissions(
            @PathVariable Long id,
            @RequestBody List<RolePermissionRequest> permissions,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            Optional<RoleResponse> updated =
                    roleService.updatePermissions(
                            id,
                            permissions
                    );

            if (updated.isEmpty()) {
                return ResponseEntity.status(404)
                        .body(
                                new ApiResponse<>(
                                        false,
                                        "Role not found",
                                        null,
                                        "NOT_FOUND"
                                )
                        );
            }

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Role permissions updated successfully",
                            updated.get(),
                            null
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    e.getMessage(),
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<?> duplicateRole(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        String createdBy =
                authentication.getName();

        Optional<RoleResponse> duplicated =
                roleService.duplicateRole(
                        id,
                        createdBy
                );

        if (duplicated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Role not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Role duplicated successfully",
                        duplicated.get(),
                        null
                )
        );
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            String status = body.get("status");

            Optional<RoleResponse> updated =
                    roleService.updateStatus(
                            id,
                            status
                    );

            if (updated.isEmpty()) {
                return ResponseEntity.status(404)
                        .body(
                                new ApiResponse<>(
                                        false,
                                        "Role not found",
                                        null,
                                        "NOT_FOUND"
                                )
                        );
            }

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Role status updated successfully",
                            updated.get(),
                            null
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    e.getMessage(),
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRole(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            boolean deleted =
                    roleService.deleteRole(id);

            if (!deleted) {
                return ResponseEntity.status(404)
                        .body(
                                new ApiResponse<>(
                                        false,
                                        "Role not found",
                                        null,
                                        "NOT_FOUND"
                                )
                        );
            }

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Role deleted successfully",
                            null,
                            null
                    )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    e.getMessage(),
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }
    }
}