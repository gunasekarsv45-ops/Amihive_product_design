package ecommerce_backend.service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.AdminUserRequest;
import ecommerce_backend.dto.AdminUserResponse;
import ecommerce_backend.entity.Role;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.RoleRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    // Only used when a role name is not found in the roles table
    private static final List<String> LEGACY_ROLES =
            List.of("ADMIN", "MANAGER", "SUPPORT");

    private record ResolvedRole(String key, Long roleId) {
    }

    public AdminUserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Get all staff members (role != USER)
    public List<AdminUserResponse> getAllStaffUsers() {

        List<Role> roles = roleRepository.findAll();

        return userRepository.findByRoleNot("USER")
                .stream()
                .map(user -> mapToResponse(user, roles))
                .collect(Collectors.toList());
    }

    // Get single staff member by id
    public Optional<AdminUserResponse> getStaffUserById(Long id) {
        return userRepository.findById(id)
                .filter(user -> !"USER".equals(user.getRole()))
                .map(this::mapToResponse);
    }

    // Create a new staff member
    public AdminUserResponse createStaffUser(AdminUserRequest request) {

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }

        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is required");
        }

        ResolvedRole resolved =
                resolveRole(request.getRoleId(), request.getRole());

        userRepository.findByEmail(request.getEmail().trim())
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Email already registered");
                });

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        user.setMobile(request.getMobile());
        user.setRole(resolved.key());
        user.setRoleId(resolved.roleId());

        User saved = userRepository.save(user);

        return mapToResponse(saved);
    }

    // Update name, mobile, email — NOT password or role
    public Optional<AdminUserResponse> updateStaffUser(Long id, AdminUserRequest request) {

        return userRepository.findById(id)
                .filter(user -> !"USER".equals(user.getRole()))
                .map(user -> {

                    if (request.getName() != null) {
                        user.setName(request.getName());
                    }

                    if (request.getEmail() != null && !request.getEmail().isBlank()) {

                        String newEmail = request.getEmail().trim();

                        userRepository.findByEmail(newEmail)
                                .ifPresent(existing -> {
                                    if (!existing.getId().equals(user.getId())) {
                                        throw new ResponseStatusException(
                                                HttpStatus.CONFLICT,
                                                "Email already registered");
                                    }
                                });

                        user.setEmail(newEmail);
                    }

                    if (request.getMobile() != null) {
                        user.setMobile(request.getMobile());
                    }

                    User updated = userRepository.save(user);
                    return mapToResponse(updated);
                });
    }

    // Change a staff member's role (accepts role name or key, any case)
    public Optional<AdminUserResponse> updateStaffRole(Long id, String newRole) {

        ResolvedRole resolved = resolveRole(null, newRole);

        return userRepository.findById(id)
                .filter(user -> !"USER".equals(user.getRole()))
                .map(user -> {
                    user.setRole(resolved.key());
                    user.setRoleId(resolved.roleId());
                    User updated = userRepository.save(user);
                    return mapToResponse(updated);
                });
    }

    // Remove staff access — demotes back to a normal customer account
    public Optional<AdminUserResponse> demoteToUser(Long id) {

        return userRepository.findById(id)
                .filter(user -> !"USER".equals(user.getRole()))
                .map(user -> {
                    user.setRole("USER");
                    user.setRoleId(null);
                    User updated = userRepository.save(user);
                    return mapToResponse(updated);
                });
    }

    // ───────────── ROLE RESOLUTION ─────────────

    private ResolvedRole resolveRole(Long roleId, String roleName) {

        Role role = null;

        if (roleId != null) {

            role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Selected role does not exist"));

        } else {

            if (roleName == null || roleName.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Role is required");
            }

            String key = Role.keyOf(roleName);

            role = roleRepository.findAll().stream()
                    .filter(r -> Role.keyOf(r.getName()).equals(key))
                    .findFirst()
                    .orElse(null);

            if (role == null) {

                if (LEGACY_ROLES.contains(key)) {
                    return new ResolvedRole(key, null);
                }

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Role not found: " + roleName);
            }
        }

        if (!"ACTIVE".equalsIgnoreCase(role.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Role \"" + role.getName() + "\" is inactive");
        }

        String roleKey = Role.keyOf(role.getName());

        if (roleKey.isEmpty() || "USER".equals(roleKey)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "This role name is reserved");
        }

        return new ResolvedRole(roleKey, role.getId());
    }

    // ───────────── MAPPING ─────────────

    private AdminUserResponse mapToResponse(User user) {
        return mapToResponse(user, roleRepository.findAll());
    }

    private AdminUserResponse mapToResponse(User user, List<Role> roles) {

        Role role = null;

        if (user.getRoleId() != null) {
            role = roles.stream()
                    .filter(r -> r.getId().equals(user.getRoleId()))
                    .findFirst()
                    .orElse(null);
        }

        if (role == null && user.getRole() != null) {
            String key = user.getRole();
            role = roles.stream()
                    .filter(r -> Role.keyOf(r.getName()).equals(key))
                    .findFirst()
                    .orElse(null);
        }

        AdminUserResponse response = new AdminUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getMobile(),
                user.getRole(),
                user.getIsBlocked()
        );

        response.setRoleId(role != null ? role.getId() : user.getRoleId());
        response.setRoleName(role != null ? role.getName() : titleCase(user.getRole()));
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLoginAt(user.getLastLoginAt());

        return response;
    }

    private String titleCase(String key) {

        if (key == null || key.isBlank()) {
            return "";
        }

        StringBuilder sb = new StringBuilder();

        for (String part : key.toLowerCase().split("_")) {
            if (part.isEmpty()) {
                continue;
            }
            if (sb.length() > 0) {
                sb.append(' ');
            }
            sb.append(Character.toUpperCase(part.charAt(0))).append(part.substring(1));
        }

        return sb.toString();
    }
}