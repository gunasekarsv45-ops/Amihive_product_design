package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import ecommerce_backend.entity.Role;
import ecommerce_backend.entity.RolePermission;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.RolePermissionRepository;
import ecommerce_backend.repository.RoleRepository;
import jakarta.servlet.http.HttpServletRequest;

@Service
public class AdminAuthorizationService {

    public static final String FULL_ADMIN_KEY = "ADMIN";
    private static final String PERM_PREFIX = "PERM_";

    public static final List<String> ALL_MODULES = List.of(
            "Dashboard", "Orders", "Products", "Inventory", "Customers",
            "Reports", "Settings", "Users", "Roles & Permissions",
            "Marketing", "Finance", "Integrations");

    private static final Map<String, Integer> ACCESS_RANK = Map.of(
            "NO_ACCESS", 0,
            "READ_ACCESS", 1,
            "WRITE_ACCESS", 2,
            "FULL_ACCESS", 3);

    private final RoleRepository roleRepository;
    private final RolePermissionRepository rolePermissionRepository;

    public AdminAuthorizationService(
            RoleRepository roleRepository,
            RolePermissionRepository rolePermissionRepository) {

        this.roleRepository = roleRepository;
        this.rolePermissionRepository = rolePermissionRepository;
    }

    // ───────────── Called by every admin controller's checkAdmin() ─────────────

    public boolean isAdmin(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            return false;
        }

        boolean staff = false;

        for (GrantedAuthority authority : authentication.getAuthorities()) {

            if ("ROLE_ADMIN".equals(authority.getAuthority())) {
                return true;
            }

            if ("ROLE_STAFF".equals(authority.getAuthority())) {
                staff = true;
            }
        }

        if (!staff) {
            return false;
        }

        HttpServletRequest request = currentRequest();

        if (request == null) {
            return false;
        }

        return staffAllowed(
                authentication,
                request.getRequestURI(),
                request.getMethod());
    }

    // ───────────── Authorities used by JwtAuthenticationFilter ─────────────

    @Transactional(readOnly = true)
    public List<GrantedAuthority> buildAuthorities(User user) {

        String key = roleKey(user);
        List<GrantedAuthority> list = new ArrayList<>();

        if ("USER".equals(key)) {
            list.add(new SimpleGrantedAuthority("ROLE_USER"));
            return list;
        }

        if (FULL_ADMIN_KEY.equals(key)) {
            list.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
            return list;
        }

        Role role = resolveRole(user);

        if (role == null) {
            throw new IllegalArgumentException(
                    "No role is assigned to this account");
        }

        if (!"ACTIVE".equalsIgnoreCase(role.getStatus())) {
            throw new IllegalArgumentException(
                    "Your role is inactive. Please contact an administrator.");
        }

        list.add(new SimpleGrantedAuthority("ROLE_STAFF"));

        for (RolePermission permission :
                rolePermissionRepository.findByRole(role)) {

            list.add(new SimpleGrantedAuthority(
                    PERM_PREFIX + permission.getModule()
                            + ":" + permission.getAccessLevel()));
        }

        return list;
    }

    // ───────────── Access summary for frontend (login + /me/access) ─────────────

    @Transactional(readOnly = true)
    public Map<String, Object> getAccessSummary(User user) {

        String key = roleKey(user);
        Map<String, Object> out = new LinkedHashMap<>();
        List<Map<String, String>> permissions = new ArrayList<>();

        out.put("role", key);

        if ("USER".equals(key)) {
            out.put("roleName", "Customer");
            out.put("fullAccess", false);
            out.put("permissions", permissions);
            return out;
        }

        Role role = resolveRole(user);

        out.put("roleId", role != null ? role.getId() : null);
        out.put("roleName", role != null ? role.getName() : key);

        if (FULL_ADMIN_KEY.equals(key)) {

            out.put("fullAccess", true);

            for (String module : ALL_MODULES) {
                permissions.add(permission(module, "FULL_ACCESS"));
            }

            out.put("permissions", permissions);
            return out;
        }

        out.put("fullAccess", false);

        if (role != null) {
            for (RolePermission p : rolePermissionRepository.findByRole(role)) {
                permissions.add(permission(p.getModule(), p.getAccessLevel()));
            }
        }

        out.put("permissions", permissions);
        return out;
    }

    // ───────────── Internals ─────────────

    private Map<String, String> permission(String module, String level) {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("module", module);
        m.put("accessLevel", level);
        return m;
    }

    private String roleKey(User user) {
        return user.getRole() == null || user.getRole().isBlank()
                ? "USER"
                : user.getRole().trim().toUpperCase();
    }

    private Role resolveRole(User user) {

        if (user.getRoleId() != null) {
            Role byId = roleRepository.findById(user.getRoleId()).orElse(null);
            if (byId != null) {
                return byId;
            }
        }

        String key = roleKey(user);

        return roleRepository.findAll().stream()
                .filter(r -> Role.keyOf(r.getName()).equals(key))
                .findFirst()
                .orElse(null);
    }

    private HttpServletRequest currentRequest() {

        if (RequestContextHolder.getRequestAttributes()
                instanceof ServletRequestAttributes attrs) {
            return attrs.getRequest();
        }

        return null;
    }

    private boolean staffAllowed(
            Authentication authentication,
            String uri,
            String method) {

        String path = uri == null ? "" : uri.toLowerCase();

        if (path.contains("/notifications")) {
            return true;
        }

        boolean read = isReadMethod(method);
        int required = requiredRank(method);

        // Role list is needed by Users page (Add/Edit user dropdown)
        if (path.contains("/admin/roles")) {

            if (read && (hasLevel(authentication, "Users", 1)
                    || hasLevel(authentication, "Roles & Permissions", 1))) {
                return true;
            }

            return hasLevel(authentication, "Roles & Permissions", required);
        }

        String module = moduleFor(path);

        if (module == null) {
            return false;
        }

        return hasLevel(authentication, module, required);
    }

    private boolean isReadMethod(String method) {
        return "GET".equalsIgnoreCase(method)
                || "HEAD".equalsIgnoreCase(method)
                || "OPTIONS".equalsIgnoreCase(method);
    }

    private int requiredRank(String method) {

        if (isReadMethod(method)) {
            return 1;
        }

        if ("DELETE".equalsIgnoreCase(method)) {
            return 3;
        }

        return 2;
    }

    private boolean hasLevel(
            Authentication authentication,
            String module,
            int requiredRank) {

        for (GrantedAuthority authority : authentication.getAuthorities()) {

            String value = authority.getAuthority();

            if (!value.startsWith(PERM_PREFIX)) {
                continue;
            }

            String body = value.substring(PERM_PREFIX.length());
            int idx = body.lastIndexOf(':');

            if (idx < 0) {
                continue;
            }

            String grantedModule = body.substring(0, idx);
            String level = body.substring(idx + 1);

            if (grantedModule.equalsIgnoreCase(module)
                    && ACCESS_RANK.getOrDefault(level.toUpperCase(), 0)
                            >= requiredRank) {
                return true;
            }
        }

        return false;
    }

    private String moduleFor(String path) {

        if (has(path, "/users", "admin-users")) return "Users";
        // CHANGED: added "vendor" and "/bills" so Vendors / Bills fall under Inventory
        if (has(path, "inventory", "purchase-order", "supplier", "warehouse", "stock", "vendor", "/bills")) return "Inventory";
        if (has(path, "order", "return")) return "Orders";
        if (has(path, "payment", "payout")) return "Finance";
        if (has(path, "customer", "segment", "support", "ticket")) return "Customers";
        if (has(path, "banner", "offer", "coupon", "review", "campaign", "brand-logo")) return "Marketing";
        if (has(path, "analytics", "report")) return "Reports";
        if (has(path, "setting")) return "Settings";
        if (has(path, "integration")) return "Integrations";
        if (has(path, "dashboard", "store-health")) return "Dashboard";
        if (has(path, "product", "categor", "brand", "color", "size", "variant")) return "Products";

        return null;
    }

    private boolean has(String path, String... parts) {
        for (String part : parts) {
            if (path.contains(part)) {
                return true;
            }
        }
        return false;
    }
}