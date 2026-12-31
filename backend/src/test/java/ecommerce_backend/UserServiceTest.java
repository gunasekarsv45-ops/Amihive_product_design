package ecommerce_backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.NotificationRepository;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.PaymentRepository;
import ecommerce_backend.repository.ReturnRepository;
import ecommerce_backend.repository.ReviewRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.repository.WishlistRepository;
import ecommerce_backend.service.UserService;

/**
 * These tests DELETE all rows from many tables in setUp(), so they must
 * never run against the real database. The properties below point the
 * test at a separate empty database (amihive_test) and recreate its
 * schema on every run. Create that database once in pgAdmin first.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:postgresql://localhost:5432/amihive_test",
        "spring.datasource.username=${DB_USERNAME:postgres}",
        "spring.datasource.password=${DB_PASSWORD:}",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class UserServiceTest {

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ReturnRepository returnRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @BeforeEach
    void setUp() {

        // Safety guard: never wipe a database that is not the test database
        assertThat(datasourceUrl)
                .as("UserServiceTest must run against the test database only")
                .contains("amihive_test");

        paymentRepository.deleteAll();
        returnRepository.deleteAll();
        orderRepository.deleteAll();
        notificationRepository.deleteAll();
        reviewRepository.deleteAll();
        wishlistRepository.deleteAll();
        addressRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void login_should_return_user_for_registered_email() {

        User user = new User(
                "Admin",
                "admin@amihive.com",
                passwordEncoder.encode("admin123"),
                "9876543210"
        );

        userRepository.save(user);

        User loggedInUser = userService.login(
                "admin@amihive.com",
                "admin123"
        );

        assertThat(loggedInUser.getEmail())
                .isEqualTo("admin@amihive.com");

        assertThat(loggedInUser.getName())
                .isEqualTo("Admin");
    }

    @Test
    void login_should_throw_unauthorized_for_unknown_email() {

        assertThatThrownBy(() ->
                userService.login(
                        "missing@amihive.com",
                        "admin123"
                )
        )
        .isInstanceOf(ResponseStatusException.class)
        .hasMessageContaining("Invalid credentials");
    }

    @Test
    void signup_should_create_customer_for_valid_details() {

        User saved = userService.signup(
                new User(
                        "Test User",
                        "valid@amihive.com",
                        "Test@1234",
                        "+919524414041"
                )
        );

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getRole()).isEqualTo("USER");
        assertThat(saved.getMobile()).isEqualTo("+919524414041");

        // Password is stored hashed, never as plain text
        assertThat(saved.getPassword()).isNotEqualTo("Test@1234");
    }

    @Test
    void signup_should_reject_weak_password() {

        assertThatThrownBy(() ->
                userService.signup(
                        new User(
                                "Test User",
                                "weak@amihive.com",
                                "password",
                                "9524414041"
                        )
                )
        )
        .isInstanceOf(ResponseStatusException.class)
        .hasMessageContaining("Password must include");
    }

    @Test
    void signup_should_reject_missing_mobile() {

        assertThatThrownBy(() ->
                userService.signup(
                        new User(
                                "Test User",
                                "nomobile@amihive.com",
                                "Test@1234",
                                null
                        )
                )
        )
        .isInstanceOf(ResponseStatusException.class)
        .hasMessageContaining("Mobile number is required");
    }
}