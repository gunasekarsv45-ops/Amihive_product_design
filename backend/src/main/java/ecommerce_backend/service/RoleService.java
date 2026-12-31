package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.RolePermissionRequest;
import ecommerce_backend.dto.RolePermissionResponse;
import ecommerce_backend.dto.RoleRequest;
import ecommerce_backend.dto.RoleResponse;
import ecommerce_backend.entity.Role;
import ecommerce_backend.entity.RolePermission;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.RolePermissionRepository;
import ecommerce_backend.repository.RoleRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRepository userRepository;

    private static final List<String> VALID_TYPES =
            Arrays.asList("SYSTEM", "CUSTOM");

    private static final List<String> VALID_STATUSES =
            Arrays.asList("ACTIVE", "INACTIVE");

    private static final List<String> VALID_ACCESS_LEVELS =
            Arrays.asList(
                    "FULL_ACCESS",
                    "WRITE_ACCESS",
                    "READ_ACCESS",
                    "NO_ACCESS"
            );

    private static final List<String> VALID_MODULES =
            Arrays.asList(
                    "Dashboard",
                    "Orders",
                    "Products",
                    "Inventory",
                    "Customers",
                    "Reports",
                    "Settings",
                    "Users",
                    "Roles & Permissions",
                    "Marketing",
                    "Finance",
                    "Integrations"
            );

    public RoleService(
            RoleRepository roleRepository,
            RolePermissionRepository rolePermissionRepository,
            UserRepository userRepository) {

        this.roleRepository = roleRepository;
        this.rolePermissionRepository = rolePermissionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles(
            String search,
            String type,
            String status) {

        List<Role> roles = roleRepository.findAll();

        return roles.stream()
                .filter(role ->
                        search == null ||
                        search.isBlank() ||
                        role.getName().toLowerCase()
                                .contains(search.toLowerCase()) ||
                        (role.getDescription() != null &&
                         role.getDescription().toLowerCase()
                                .contains(search.toLowerCase())))
                .filter(role ->
                        type == null ||
                        type.isBlank() ||
                        role.getType().equalsIgnoreCase(type))
                .filter(role ->
                        status == null ||
                        status.isBlank() ||
                        role.getStatus().equalsIgnoreCase(status))
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<RoleResponse> getRoleById(Long id) {

        return roleRepository.findById(id)
                .map(this::mapToResponse);
    }

    @Transactional
    public RoleResponse createRole(
            RoleRequest request,
            String createdBy) {

        validateRoleRequest(request);

        if (roleRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new IllegalArgumentException(
                    "Role with this name already exists"
            );
        }

        assertKeyAvailable(request.getName(), null);

        Role role = new Role();

        role.setName(request.getName().trim());
        role.setSubtitle(request.getSubtitle());
        role.setType(
                normalizeType(request.getType())
        );
        role.setDescription(request.getDescription());
        role.setStatus(
                normalizeStatus(request.getStatus())
        );
        role.setCreatedBy(createdBy);

        Role savedRole = roleRepository.save(role);

        savePermissions(
                savedRole,
                request.getPermissions()
        );

        return mapToResponse(savedRole);
    }

    @Transactional
    public Optional<RoleResponse> updateRole(
            Long id,
            RoleRequest request) {

        validateRoleRequest(request);

        Optional<Role> optionalRole =
                roleRepository.findById(id);

        if (optionalRole.isEmpty()) {
            return Optional.empty();
        }

        Role role = optionalRole.get();

        Optional<Role> duplicate =
                roleRepository.findByNameIgnoreCase(
                        request.getName().trim()
                );

        if (duplicate.isPresent() &&
                !duplicate.get().getId().equals(id)) {

            throw new IllegalArgumentException(
                    "Role with this name already exists"
            );
        }

        assertKeyAvailable(request.getName(), id);

        String oldKey = Role.keyOf(role.getName());
        String newKey = Role.keyOf(request.getName());
        boolean renamed = !oldKey.equals(newKey);

        if (renamed &&
                AdminAuthorizationService.FULL_ADMIN_KEY.equals(oldKey)) {

            throw new IllegalArgumentException(
                    "The Admin role cannot be renamed"
            );
        }

        role.setName(request.getName().trim());
        role.setSubtitle(request.getSubtitle());

        if (request.getType() != null &&
                !request.getType().isBlank()) {

            role.setType(
                    normalizeType(request.getType())
            );
        }

        role.setDescription(request.getDescription());

        if (request.getStatus() != null &&
                !request.getStatus().isBlank()) {

            role.setStatus(
                    normalizeStatus(request.getStatus())
            );
        }

        Role savedRole = roleRepository.save(role);

        // Keep users.role in sync when the role is renamed
        if (renamed) {

            List<User> affected = new ArrayList<>();
            affected.addAll(userRepository.findByRoleId(id));
            affected.addAll(userRepository.findByRole(oldKey));

            for (User user : affected) {
                user.setRole(newKey);
                user.setRoleId(id);
            }

            userRepository.saveAll(affected);
        }

        if (request.getPermissions() != null) {
            savePermissions(
                    savedRole,
                    request.getPermissions()
            );
        }

        return Optional.of(mapToResponse(savedRole));
    }

    @Transactional
    public Optional<RoleResponse> updatePermissions(
            Long id,
            List<RolePermissionRequest> permissions) {

        Optional<Role> optionalRole =
                roleRepository.findById(id);

        if (optionalRole.isEmpty()) {
            return Optional.empty();
        }

        if (permissions == null) {
            throw new IllegalArgumentException(
                    "Permissions are required"
            );
        }

        validatePermissions(permissions);

        Role role = optionalRole.get();

        savePermissions(
                role,
                permissions
        );

        return Optional.of(mapToResponse(role));
    }

    @Transactional
    public Optional<RoleResponse> duplicateRole(
            Long id,
            String createdBy) {

        Optional<Role> optionalRole =
                roleRepository.findById(id);

        if (optionalRole.isEmpty()) {
            return Optional.empty();
        }

        Role original = optionalRole.get();

        String newName =
                original.getName() + " Copy";

        int counter = 2;

        while (roleRepository.existsByNameIgnoreCase(newName)) {

            newName =
                    original.getName() +
                    " Copy " +
                    counter;

            counter++;
        }

        Role duplicate = new Role();

        duplicate.setName(newName);
        duplicate.setSubtitle(original.getSubtitle());
        duplicate.setType("CUSTOM");
        duplicate.setDescription(original.getDescription());
        duplicate.setStatus("ACTIVE");
        duplicate.setCreatedBy(createdBy);

        Role savedDuplicate =
                roleRepository.save(duplicate);

        List<RolePermission> originalPermissions =
                rolePermissionRepository.findByRole(original);

        List<RolePermission> duplicatePermissions =
                new ArrayList<>();

        for (RolePermission permission :
                originalPermissions) {

            RolePermission copy =
                    new RolePermission();

            copy.setRole(savedDuplicate);
            copy.setModule(
                    permission.getModule()
            );
            copy.setAccessLevel(
                    permission.getAccessLevel()
            );

            duplicatePermissions.add(copy);
        }

        rolePermissionRepository.saveAll(
                duplicatePermissions
        );

        return Optional.of(
                mapToResponse(savedDuplicate)
        );
    }

    @Transactional
    public Optional<RoleResponse> updateStatus(
            Long id,
            String status) {

        if (status == null ||
                !VALID_STATUSES.contains(
                        status.toUpperCase()
                )) {

            throw new IllegalArgumentException(
                    "Status must be ACTIVE or INACTIVE"
            );
        }

        Optional<Role> optionalRole =
                roleRepository.findById(id);

        if (optionalRole.isEmpty()) {
            return Optional.empty();
        }

        Role role = optionalRole.get();

        role.setStatus(
                status.toUpperCase()
        );

        Role saved =
                roleRepository.save(role);

        return Optional.of(
                mapToResponse(saved)
        );
    }

    @Transactional
    public boolean deleteRole(Long id) {

        Optional<Role> optionalRole =
                roleRepository.findById(id);

        if (optionalRole.isEmpty()) {
            return false;
        }

        Role role = optionalRole.get();

        if ("SYSTEM".equalsIgnoreCase(
                role.getType())) {

            throw new IllegalArgumentException(
                    "System roles cannot be deleted"
            );
        }

        long assigned = countAssignedUsers(role);

        if (assigned > 0) {
            throw new IllegalArgumentException(
                    "This role is assigned to " + assigned +
                    " user(s). Reassign them before deleting it."
            );
        }

        rolePermissionRepository.deleteByRole(role);

        roleRepository.delete(role);

        return true;
    }

    /*
     * Saves a complete permission set for a role.
     * flush() is required because of the unique constraint on
     * (role_id, module): DELETE must run before INSERT.
     */
    private void savePermissions(
            Role role,
            List<RolePermissionRequest> requests) {

        if (requests == null) {
            return;
        }

        validatePermissions(requests);

        rolePermissionRepository.deleteByRole(role);

        rolePermissionRepository.flush();

        List<RolePermission> permissions =
                new ArrayList<>();

        for (RolePermissionRequest request :
                requests) {

            RolePermission permission =
                    new RolePermission();

            permission.setRole(role);

            permission.setModule(
                    request.getModule().trim()
            );

            permission.setAccessLevel(
                    request.getAccessLevel()
                            .toUpperCase()
            );

            permissions.add(permission);
        }

        rolePermissionRepository.saveAll(
                permissions
        );
    }

    private void assertKeyAvailable(
            String name,
            Long excludeId) {

        String key = Role.keyOf(name);

        boolean taken = roleRepository.findAll().stream()
                .filter(r -> excludeId == null ||
                        !r.getId().equals(excludeId))
                .anyMatch(r -> Role.keyOf(r.getName()).equals(key));

        if (taken) {
            throw new IllegalArgumentException(
                    "A role with a very similar name already exists"
            );
        }
    }

    private void validateRoleRequest(
            RoleRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Role request is required"
            );
        }

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new IllegalArgumentException(
                    "Role name is required"
            );
        }

        String key = Role.keyOf(request.getName());

        if (key.isEmpty() || "USER".equals(key)) {
            throw new IllegalArgumentException(
                    "This role name is reserved"
            );
        }

        if (request.getType() != null &&
                !request.getType().isBlank()) {

            String type =
                    request.getType().toUpperCase();

            if (!VALID_TYPES.contains(type)) {

                throw new IllegalArgumentException(
                        "Type must be SYSTEM or CUSTOM"
                );
            }
        }

        if (request.getStatus() != null &&
                !request.getStatus().isBlank()) {

            String status =
                    request.getStatus().toUpperCase();

            if (!VALID_STATUSES.contains(status)) {

                throw new IllegalArgumentException(
                        "Status must be ACTIVE or INACTIVE"
                );
            }
        }

        if (request.getPermissions() != null) {

            validatePermissions(
                    request.getPermissions()
            );
        }
    }

    private void validatePermissions(
            List<RolePermissionRequest> permissions) {

        for (RolePermissionRequest permission :
                permissions) {

            if (permission == null ||
                    permission.getModule() == null ||
                    permission.getModule().isBlank()) {

                throw new IllegalArgumentException(
                        "Permission module is required"
                );
            }

            if (!VALID_MODULES.contains(
                    permission.getModule().trim())) {

                throw new IllegalArgumentException(
                        "Invalid permission module: " +
                        permission.getModule()
                );
            }

            if (permission.getAccessLevel() == null ||
                    !VALID_ACCESS_LEVELS.contains(
                            permission.getAccessLevel()
                                    .toUpperCase())) {

                throw new IllegalArgumentException(
                        "Invalid access level for module: " +
                        permission.getModule()
                );
            }
        }
    }

    private String normalizeType(String type) {

        if (type == null ||
                type.isBlank()) {

            return "CUSTOM";
        }

        return type.toUpperCase();
    }

    private String normalizeStatus(String status) {

        if (status == null ||
                status.isBlank()) {

            return "ACTIVE";
        }

        return status.toUpperCase();
    }

    private RoleResponse mapToResponse(
            Role role) {

        RoleResponse response =
                new RoleResponse();

        response.setId(
                role.getId()
        );

        response.setName(
                role.getName()
        );

        response.setSubtitle(
                role.getSubtitle()
        );

        response.setType(
                role.getType()
        );

        response.setDescription(
                role.getDescription()
        );

        response.setStatus(
                role.getStatus()
        );

        response.setCreatedOn(
                role.getCreatedOn()
        );

        response.setLastUpdated(
                role.getLastUpdated()
        );

        response.setCreatedBy(
                role.getCreatedBy()
        );

        response.setUsers(
                countAssignedUsers(role)
        );

        List<RolePermissionResponse> permissions =
                rolePermissionRepository
                        .findByRole(role)
                        .stream()
                        .map(permission ->
                                new RolePermissionResponse(
                                        permission.getId(),
                                        permission.getModule(),
                                        permission.getAccessLevel()
                                )
                        )
                        .toList();

        response.setPermissions(
                permissions
        );

        return response;
    }

    // Users linked by roleId, plus legacy users whose role key matches
    private long countAssignedUsers(
            Role role) {

        return userRepository.countByRoleId(role.getId())
                + userRepository.countByRoleIdIsNullAndRole(
                        Role.keyOf(role.getName()));
    }
}