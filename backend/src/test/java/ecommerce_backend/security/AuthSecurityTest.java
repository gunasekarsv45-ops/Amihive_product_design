package ecommerce_backend.security;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;

import ecommerce_backend.entity.Role;
import ecommerce_backend.entity.RolePermission;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.RolePermissionRepository;
import ecommerce_backend.repository.RoleRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthSecurityTest {

    @Mock
    private UserRepository repository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private RolePermissionRepository rolePermissionRepository;

    private JwtService jwtService;

    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @BeforeEach
    void setUp() {

        jwtService = new JwtService(
                "test-secret-key-for-jwt-security-testing-123456789"
        );

        AdminAuthorizationService adminAuthorizationService =
                new AdminAuthorizationService(
                        roleRepository,
                        rolePermissionRepository
                );

        jwtAuthenticationFilter =
                new JwtAuthenticationFilter(
                        jwtService,
                        repository,
                        adminAuthorizationService
                );

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {

        SecurityContextHolder.clearContext();
    }

    @Test
    void activeUserTokenShouldAuthenticate() throws Exception {

        User user = account("USER");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNotNull();

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getAuthorities()
        )
        .extracting("authority")
        .containsExactly("ROLE_USER");
    }

    @Test
    void adminTokenShouldAuthenticateAsAdmin() throws Exception {

        User user = account("ADMIN");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNotNull();

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getAuthorities()
        )
        .extracting("authority")
        .containsExactly("ROLE_ADMIN");
    }

    @Test
    void customRoleTokenShouldAuthenticateAsStaffWithPermissions()
            throws Exception {

        User user = account("CONTENT_MANAGER");
        user.setRoleId(3L);

        Role role = new Role();
        role.setId(3L);
        role.setName("Content Manager");
        role.setStatus("ACTIVE");

        RolePermission permission = new RolePermission();
        permission.setRole(role);
        permission.setModule("Products");
        permission.setAccessLevel("FULL_ACCESS");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        when(roleRepository.findById(3L))
                .thenReturn(Optional.of(role));

        when(rolePermissionRepository.findByRole(role))
                .thenReturn(List.of(permission));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNotNull();

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getAuthorities()
        )
        .extracting("authority")
        .containsExactlyInAnyOrder(
                "ROLE_STAFF",
                "PERM_Products:FULL_ACCESS"
        );
    }

    @Test
    void inactiveCustomRoleShouldBeRejected() throws Exception {

        User user = account("CONTENT_MANAGER");
        user.setRoleId(3L);

        Role role = new Role();
        role.setId(3L);
        role.setName("Content Manager");
        role.setStatus("INACTIVE");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        when(roleRepository.findById(3L))
                .thenReturn(Optional.of(role));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void blockedUserTokenShouldBeRejected() throws Exception {

        User user = account("USER");

        user.setIsBlocked(true);

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void deletedUserTokenShouldBeRejected() throws Exception {

        User user = account("USER");

        user.setIsDeleted(true);

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void invalidTokenShouldBeRejected() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer invalid-token"
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void unknownUserTokenShouldBeRejected() throws Exception {

        User user = account("USER");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.empty());

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void tokenWithDifferentUserIdShouldBeRejected()
            throws Exception {

        User user = account("USER");

        String token =
                jwtService.generateToken(user);

        user.setId(100L);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void roleChangedFromAdminToUserShouldUseCurrentDatabaseRole()
            throws Exception {

        User user = account("ADMIN");

        String token =
                jwtService.generateToken(user);

        user.setRole("USER");

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNotNull();

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getAuthorities()
        )
        .extracting("authority")
        .containsExactly("ROLE_USER");
    }

    // A role key with no matching row in the roles table is rejected
    @Test
    void invalidRoleShouldBeRejected() throws Exception {

        User user = account("MANAGER");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void tokenWithDifferentSigningKeyShouldBeRejected()
            throws Exception {

        User user = account("USER");

        JwtService differentJwtService =
                new JwtService(
                        "different-secret-key-for-testing-123456789"
                );

        String token =
                differentJwtService.generateToken(user);

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void logoutRevokesExistingToken() throws Exception {

        User user = account("USER");

        String token =
                jwtService.generateToken(user);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNotNull();

        int currentVersion =
                user.getTokenVersion() != null
                        ? user.getTokenVersion()
                        : 0;

        user.setTokenVersion(
                currentVersion + 1
        );

        SecurityContextHolder.clearContext();

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void tokenWithoutAuthorizationHeaderShouldNotAuthenticate()
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    @Test
    void tokenWithWrongUserTokenVersionShouldBeRejected()
            throws Exception {

        User user = account("USER");

        String token =
                jwtService.generateToken(user);

        user.setTokenVersion(1);

        when(repository.findByEmail(user.getEmail()))
                .thenReturn(Optional.of(user));

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        jwtAuthenticationFilter.doFilter(
                request,
                new MockHttpServletResponse(),
                (incoming, outgoing) -> {
                }
        );

        assertThat(
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
        ).isNull();
    }

    private User account(String role) {

        User user = new User(
                "Test",
                "test@example.com",
                "password123",
                "9876543210"
        );

        user.setId(99L);
        user.setRole(role);
        user.setTokenVersion(0);
        user.setIsBlocked(false);
        user.setIsDeleted(false);

        return user;
    }
}