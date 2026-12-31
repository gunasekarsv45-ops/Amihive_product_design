# AmiHive E-Commerce Backend

Backend REST API for the AmiHive e-commerce application, built with
Java, Spring Boot, Spring Data JPA, Hibernate, and PostgreSQL. The
project contains customer-facing APIs and administration APIs for
managing products, orders, users, payments, inventory, analytics, store
settings, and related e-commerce workflows.

> **Project status:** Under active development. Check the current
> controllers, security configuration, and application properties before
> relying on any endpoint or deployment setting.

## Tech Stack

-   Java (the project has been run locally with a configured JDK; use
    the JDK version supported by `pom.xml`)
-   Spring Boot
-   Spring Web
-   Spring Data JPA
-   Hibernate
-   PostgreSQL
-   Maven Wrapper
-   JWT-based authentication and Spring Security
-   H2 for local in-memory runs when the datasource environment
    variables are overridden
-   SQL seed script for brand-logo data

The exact dependency versions are defined in `pom.xml`.

## Main Capabilities

The source tree contains controllers, services, repositories, entities,
and DTOs for the following areas:

### Customer features

-   User registration, login, profile, and password-reset request flows
-   Home page content and product browsing
-   Product details, variants, categories, subcategories, brands,
    colors, and sizes
-   Search
-   Cart and checkout
-   Addresses
-   Orders and order tracking
-   Wishlist
-   Offers and banners
-   Product reviews
-   Newsletter subscriptions
-   Notifications
-   Support tickets

### Admin and store management

-   Admin overview and user management
-   Product and catalog administration
-   Order and return management
-   Payment and payout management
-   Inventory and stock movements
-   Analytics and customer metrics
-   Customer segments and campaigns
-   Roles and permissions
-   Store health and store settings
-   Integrations
-   Offer and banner management

These are capability areas inferred from the source filenames. For exact
routes, HTTP methods, request formats, and permissions, inspect the
corresponding controller classes.

## Project Structure

The following reflects the `tree src /F` output supplied for this
project. Build files such as `pom.xml`, the Maven Wrapper, and
`.gitignore` are at the repository root.

``` text
E-commerce_backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── ecommerce_backend/
│   │   │       ├── EcommerceBackendApplication.java
│   │   │       ├── config/
│   │   │       │   ├── CorsConfig.java
│   │   │       │   ├── DataSeeder.java
│   │   │       │   ├── MailConfig.java
│   │   │       │   ├── RequestLoggingFilter.java
│   │   │       │   ├── SecurityConfig.java
│   │   │       │   ├── StaticResourceConfig.java
│   │   │       │   └── WebConfig.java
│   │   │       ├── controller/
│   │   │       │   ├── AddressController.java
│   │   │       │   ├── AdminController.java
│   │   │       │   ├── AdminOfferController.java
│   │   │       │   ├── AdminOrderController.java
│   │   │       │   ├── AdminPaymentController.java
│   │   │       │   ├── AdminProductController.java
│   │   │       │   ├── AdminReturnController.java
│   │   │       │   ├── AdminUserController.java
│   │   │       │   ├── AnalyticsController.java
│   │   │       │   ├── BannerController.java
│   │   │       │   ├── BrandController.java
│   │   │       │   ├── CartController.java
│   │   │       │   ├── CategoryController.java
│   │   │       │   ├── CheckoutController.java
│   │   │       │   ├── ColorController.java
│   │   │       │   ├── CustomerController.java
│   │   │       │   ├── HomeController.java
│   │   │       │   ├── IntegrationController.java
│   │   │       │   ├── InventoryController.java
│   │   │       │   ├── NewsletterController.java
│   │   │       │   ├── NotificationController.java
│   │   │       │   ├── OfferController.java
│   │   │       │   ├── OrderController.java
│   │   │       │   ├── PaymentController.java
│   │   │       │   ├── PayoutController.java
│   │   │       │   ├── ProductController.java
│   │   │       │   ├── ProductVariantController.java
│   │   │       │   ├── ProfileController.java
│   │   │       │   ├── ReturnController.java
│   │   │       │   ├── ReviewController.java
│   │   │       │   ├── RoleController.java
│   │   │       │   ├── SearchController.java
│   │   │       │   ├── SegmentController.java
│   │   │       │   ├── SizeController.java
│   │   │       │   ├── StoreHealthController.java
│   │   │       │   ├── StoreProductController.java
│   │   │       │   ├── StoreSettingsController.java
│   │   │       │   ├── SubcategoryController.java
│   │   │       │   ├── SupportTicketController.java
│   │   │       │   ├── UserController.java
│   │   │       │   └── WishlistController.java
│   │   │       ├── dto/
│   │   │       │   ├── AddressResponse.java
│   │   │       │   ├── AdminOrderItemRequest.java
│   │   │       │   ├── AdminOrderRequest.java
│   │   │       │   ├── AdminOrderStatusRequest.java
│   │   │       │   ├── AdminUserRequest.java
│   │   │       │   ├── AdminUserResponse.java
│   │   │       │   ├── AnalyticsOverviewResponse.java
│   │   │       │   ├── ApiResponse.java
│   │   │       │   ├── BannerKpiResponse.java
│   │   │       │   ├── BannerRequest.java
│   │   │       │   ├── BannerResponse.java
│   │   │       │   ├── CampaignRequest.java
│   │   │       │   ├── CampaignResponse.java
│   │   │       │   ├── CartDtos.java
│   │   │       │   ├── CategorySalesResponse.java
│   │   │       │   ├── CheckoutRequest.java
│   │   │       │   ├── CheckoutResponse.java
│   │   │       │   ├── CustomerAcquisitionResponse.java
│   │   │       │   ├── CustomerKpiResponse.java
│   │   │       │   ├── CustomerLocationResponse.java
│   │   │       │   ├── CustomerMetricsResponse.java
│   │   │       │   ├── CustomerRequest.java
│   │   │       │   ├── CustomerResponse.java
│   │   │       │   ├── CustomerSegmentCountResponse.java
│   │   │       │   ├── CustomerSummaryResponse.java
│   │   │       │   ├── ForgotPasswordRequest.java
│   │   │       │   ├── HomeDtos.java
│   │   │       │   ├── IntegrationRequest.java
│   │   │       │   ├── IntegrationResponse.java
│   │   │       │   ├── IntegrationSummaryResponse.java
│   │   │       │   ├── InventoryKpiResponse.java
│   │   │       │   ├── InventoryResponse.java
│   │   │       │   ├── LoginRequest.java
│   │   │       │   ├── LoginResponse.java
│   │   │       │   ├── NotificationResponse.java
│   │   │       │   ├── OfferRequest.java
│   │   │       │   ├── OfferResponse.java
│   │   │       │   ├── OrderItemResponse.java
│   │   │       │   ├── OrderRequest.java
│   │   │       │   ├── OrderResponse.java
│   │   │       │   ├── PaymentRefundRequest.java
│   │   │       │   ├── PaymentRequest.java
│   │   │       │   ├── PaymentResponse.java
│   │   │       │   ├── PaymentStatusRequest.java
│   │   │       │   ├── PayoutRequest.java
│   │   │       │   ├── PayoutResponse.java
│   │   │       │   ├── ProductDetailResponse.java
│   │   │       │   ├── ProfileDtos.java
│   │   │       │   ├── PurchaseOrderRequest.java
│   │   │       │   ├── RecentOrderResponse.java
│   │   │       │   ├── RecentSignupResponse.java
│   │   │       │   ├── ReorderSettingsRequest.java
│   │   │       │   ├── ResetPasswordRequest.java
│   │   │       │   ├── ReturnRequest.java
│   │   │       │   ├── ReturnResponse.java
│   │   │       │   ├── RevenueDataResponse.java
│   │   │       │   ├── ReviewReplyRequest.java
│   │   │       │   ├── ReviewRequest.java
│   │   │       │   ├── ReviewResponse.java
│   │   │       │   ├── RolePermissionRequest.java
│   │   │       │   ├── RolePermissionResponse.java
│   │   │       │   ├── RoleRequest.java
│   │   │       │   ├── RoleResponse.java
│   │   │       │   ├── SearchDtos.java
│   │   │       │   ├── SegmentActivityResponse.java
│   │   │       │   ├── SegmentAnalyticsRequest.java
│   │   │       │   ├── SegmentAnalyticsResponse.java
│   │   │       │   ├── SegmentKpiResponse.java
│   │   │       │   ├── SegmentOverviewResponse.java
│   │   │       │   ├── SegmentPageResponse.java
│   │   │       │   ├── SegmentRequest.java
│   │   │       │   ├── SegmentResponse.java
│   │   │       │   ├── StockAdjustmentRequest.java
│   │   │       │   ├── StockMovementResponse.java
│   │   │       │   ├── StoreHealthResponse.java
│   │   │       │   ├── StoreSettingsRequest.java
│   │   │       │   ├── StoreSettingsResponse.java
│   │   │       │   ├── SupportReplyRequest.java
│   │   │       │   ├── SupportReplyResponse.java
│   │   │       │   ├── SupportTicketAssignRequest.java
│   │   │       │   ├── SupportTicketPriorityRequest.java
│   │   │       │   ├── SupportTicketRequest.java
│   │   │       │   ├── SupportTicketResponse.java
│   │   │       │   ├── SupportTicketStatusRequest.java
│   │   │       │   ├── TopPerformingSegmentResponse.java
│   │   │       │   ├── TopProductResponse.java
│   │   │       │   ├── TrackingEventResponse.java
│   │   │       │   ├── TrackingResponse.java
│   │   │       │   ├── TrafficResponse.java
│   │   │       │   └── WishlistItemResponse.java
│   │   │       ├── entity/
│   │   │       │   ├── Address.java
│   │   │       │   ├── Banner.java
│   │   │       │   ├── Brand.java
│   │   │       │   ├── BudgetTierConfig.java
│   │   │       │   ├── CartItem.java
│   │   │       │   ├── Category.java
│   │   │       │   ├── Color.java
│   │   │       │   ├── DiscountType.java
│   │   │       │   ├── HomeContent.java
│   │   │       │   ├── Integration.java
│   │   │       │   ├── NewsletterSubscriber.java
│   │   │       │   ├── Notification.java
│   │   │       │   ├── Offer.java
│   │   │       │   ├── Order.java
│   │   │       │   ├── OrderItem.java
│   │   │       │   ├── Payment.java
│   │   │       │   ├── Payout.java
│   │   │       │   ├── Product.java
│   │   │       │   ├── ProductContent.java
│   │   │       │   ├── ProductVariant.java
│   │   │       │   ├── PurchaseOrder.java
│   │   │       │   ├── Return.java
│   │   │       │   ├── Review.java
│   │   │       │   ├── Role.java
│   │   │       │   ├── RolePermission.java
│   │   │       │   ├── SearchTerm.java
│   │   │       │   ├── Segment.java
│   │   │       │   ├── SegmentActivity.java
│   │   │       │   ├── SegmentCampaign.java
│   │   │       │   ├── Size.java
│   │   │       │   ├── StockMovement.java
│   │   │       │   ├── StoreSettings.java
│   │   │       │   ├── Subcategory.java
│   │   │       │   ├── Supplier.java
│   │   │       │   ├── SupportReply.java
│   │   │       │   ├── SupportTicket.java
│   │   │       │   ├── User.java
│   │   │       │   ├── Warehouse.java
│   │   │       │   └── Wishlist.java
│   │   │       ├── exception/
│   │   │       │   └── GlobalExceptionHandler.java
│   │   │       ├── repository/
│   │   │       │   ├── AddressRepository.java
│   │   │       │   ├── AnalyticsRepository.java
│   │   │       │   ├── BannerRepository.java
│   │   │       │   ├── BrandRepository.java
│   │   │       │   ├── BudgetTierConfigRepository.java
│   │   │       │   ├── CartRepository.java
│   │   │       │   ├── CategoryRepository.java
│   │   │       │   ├── ColorRepository.java
│   │   │       │   ├── HomeContentRepository.java
│   │   │       │   ├── IntegrationRepository.java
│   │   │       │   ├── NewsletterSubscriberRepository.java
│   │   │       │   ├── NotificationRepository.java
│   │   │       │   ├── OfferRepository.java
│   │   │       │   ├── OrderItemRepository.java
│   │   │       │   ├── OrderRepository.java
│   │   │       │   ├── PaymentRepository.java
│   │   │       │   ├── PayoutRepository.java
│   │   │       │   ├── ProductContentRepository.java
│   │   │       │   ├── ProductRepository.java
│   │   │       │   ├── ProductVariantRepository.java
│   │   │       │   ├── PurchaseOrderRepository.java
│   │   │       │   ├── ReturnRepository.java
│   │   │       │   ├── ReviewRepository.java
│   │   │       │   ├── ReviewStatsRepository.java
│   │   │       │   ├── RolePermissionRepository.java
│   │   │       │   ├── RoleRepository.java
│   │   │       │   ├── SearchTermRepository.java
│   │   │       │   ├── SegmentActivityRepository.java
│   │   │       │   ├── SegmentCampaignRepository.java
│   │   │       │   ├── SegmentRepository.java
│   │   │       │   ├── SizeRepository.java
│   │   │       │   ├── StockMovementRepository.java
│   │   │       │   ├── StoreSettingsRepository.java
│   │   │       │   ├── SubcategoryRepository.java
│   │   │       │   ├── SupplierRepository.java
│   │   │       │   ├── SupportReplyRepository.java
│   │   │       │   ├── SupportTicketRepository.java
│   │   │       │   ├── UserRepository.java
│   │   │       │   ├── WarehouseRepository.java
│   │   │       │   └── WishlistRepository.java
│   │   │       ├── security/
│   │   │       │   └── JwtAuthenticationFilter.java
│   │   │       └── service/
│   │   │           ├── AddressService.java
│   │   │           ├── AdminAuthorizationService.java
│   │   │           ├── AdminService.java
│   │   │           ├── AdminUserService.java
│   │   │           ├── AnalyticsService.java
│   │   │           ├── BannerService.java
│   │   │           ├── BrandService.java
│   │   │           ├── CartService.java
│   │   │           ├── CategoryService.java
│   │   │           ├── CheckoutService.java
│   │   │           ├── ColorService.java
│   │   │           ├── EmailService.java
│   │   │           ├── HomeService.java
│   │   │           ├── IntegrationService.java
│   │   │           ├── JwtService.java
│   │   │           ├── NotificationService.java
│   │   │           ├── OfferService.java
│   │   │           ├── OrderService.java
│   │   │           ├── PaymentService.java
│   │   │           ├── PayoutService.java
│   │   │           ├── PricingService.java
│   │   │           ├── ProductContentService.java
│   │   │           ├── ProductListContentService.java
│   │   │           ├── ProductService.java
│   │   │           ├── ProductVariantService.java
│   │   │           ├── ProfileService.java
│   │   │           ├── ReturnService.java
│   │   │           ├── ReviewService.java
│   │   │           ├── RoleService.java
│   │   │           ├── SearchService.java
│   │   │           ├── SegmentActivityService.java
│   │   │           ├── SegmentCampaignService.java
│   │   │           ├── SegmentService.java
│   │   │           ├── SizeService.java
│   │   │           ├── StoreHealthService.java
│   │   │           ├── StoreProductService.java
│   │   │           ├── StoreSettingsService.java
│   │   │           ├── SubcategoryService.java
│   │   │           ├── SupportTicketService.java
│   │   │           ├── TrackingService.java
│   │   │           ├── UserService.java
│   │   │           └── WishlistService.java
│   │   └── resources/
│   │       ├── application.properties
│   │       └── db/
│   │           └── brands_logo_seed.sql
│   └── test/
│       └── java/
│           └── ecommerce_backend/
│               ├── EcommerceBackendApplicationTests.java
│               ├── UserServiceTest.java
│               └── security/
│                   └── AuthSecurityTest.java
├── pom.xml
├── mvnw
├── mvnw.cmd
└── .gitignore
```

## Architecture

The application follows a layered Spring architecture:

``` text
HTTP Request
    ↓
Controller
    ↓
Service
    ↓
Repository (Spring Data JPA)
    ↓
PostgreSQL / configured datasource
```

-   **`controller/`** --- Defines HTTP API endpoints and handles
    request/response mapping.
-   **`service/`** --- Contains application and business logic.
-   **`repository/`** --- Provides database access through Spring Data
    repositories.
-   **`entity/`** --- Defines JPA entities mapped to database tables.
-   **`dto/`** --- Holds request and response data-transfer objects.
-   **`config/`** --- Contains application configuration, CORS,
    security, mail, seeding, logging, and static-resource setup.
-   **`security/`** --- Contains the JWT authentication filter.
-   **`exception/`** --- Contains centralized exception handling.
-   **`resources/`** --- Contains application properties and SQL seed
    resources.
-   **`src/test/`** --- Contains application, service, and security
    tests.

## Database Configuration

The default database configuration is maintained in:

``` text
src/main/resources/application.properties
```

For a local PostgreSQL setup, configure the datasource values in your
local environment or properties file. Example:

``` properties
spring.datasource.url=jdbc:postgresql://localhost:5432/amihive_ecom
spring.datasource.username=YOUR_DATABASE_USERNAME
spring.datasource.password=YOUR_DATABASE_PASSWORD
```

Use the PostgreSQL driver and the database settings declared by the
project. Do not commit real passwords, JWT secrets, mail credentials, or
other secrets to GitHub. Prefer environment variables for local and
deployment secrets.

The project also has an H2 in-memory launch option using PowerShell
environment variables, shown below. H2 is temporary in-memory storage;
it is not a replacement for PostgreSQL and its data is not retained
after the application stops.

## Run the Application

### Option A: Run from the repository folder

Open PowerShell in the repository:

``` powershell
cd C:\Users\99220\Desktop\E-commerce_backend
```

Set the JDK path if that is the JDK you intend to use:

``` powershell
$env:JAVA_HOME='C:\Program Files\Java\jdk-23'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
java -version
```

Then start Spring Boot:

``` powershell
.\mvnw.cmd spring-boot:run
```

Use the JDK version compatible with the project's `pom.xml`; do not
assume the same JDK path exists on another machine.

### Option B: Run from the Desktop folder with an H2 in-memory datasource

If the repository is located at
`C:\Users\99220\Desktop\E-commerce_backend`, run the following from
`C:\Users\99220\Desktop` when you specifically want the H2 local run:

``` powershell
$env:JAVA_HOME='C:\Program Files\Java\jdk-23'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
$env:SPRING_DATASOURCE_URL='jdbc:h2:mem:amihive;MODE=PostgreSQL;DB_CLOSE_DELAY=-1'
$env:SPRING_DATASOURCE_DRIVER_CLASS_NAME='org.h2.Driver'
$env:SPRING_DATASOURCE_USERNAME='sa'
$env:SPRING_DATASOURCE_PASSWORD=''
$env:SPRING_SQL_INIT_MODE='never'
$env:SPRING_JPA_SHOW_SQL='false'
$env:SPRING_MAIL_USERNAME='local'
$env:SPRING_MAIL_PASSWORD='local'

.\E-commerce_backend\mvnw.cmd -f .\E-commerce_backend\pom.xml spring-boot:run
```

These environment variables override matching Spring configuration
properties for that PowerShell session. They do not modify
`application.properties`. The H2 driver must be available in the project
dependencies for this mode to work.

The default Spring Boot address is usually:

``` text
http://localhost:8080
```

Confirm the active port and startup logs if the application
configuration overrides the default.

## API Endpoints

The project has many controllers, so this README intentionally does not
guess every URL or HTTP method. Use each controller's mappings as the
source of truth.

Examples of where to look:

  API area                 Controller
  ------------------------ ---------------------------------------------------
  Registration and login   `UserController.java`
  Profile                  `ProfileController.java`
  Home page                `HomeController.java`
  Products                 `ProductController.java`
  Product variants         `ProductVariantController.java`
  Cart                     `CartController.java`
  Checkout                 `CheckoutController.java`
  Orders                   `OrderController.java`
  Tracking                 `OrderController.java` and `TrackingService.java`
  Payments                 `PaymentController.java`
  Wishlist                 `WishlistController.java`
  Reviews                  `ReviewController.java`
  Admin overview           `AdminController.java`
  Admin users              `AdminUserController.java`
  Admin products           `AdminProductController.java`
  Admin orders             `AdminOrderController.java`
  Inventory                `InventoryController.java`
  Analytics                `AnalyticsController.java`
  Roles and permissions    `RoleController.java`
  Store health             `StoreHealthController.java`
  Store settings           `StoreSettingsController.java`
  Support tickets          `SupportTicketController.java`

Inspect the annotations in the relevant controller to confirm the base
path, HTTP method, request body, authentication requirements, and
response shape.

## Frontend Integration

The frontend can call the backend over HTTP. The API base URL used by a
frontend should match the backend host and port, for example:

``` text
http://localhost:8080
```

Check the controller mappings for the exact API paths. If the frontend
uses another origin or port, verify the allowed origins in
`CorsConfig.java`, `WebConfig.java`, and `SecurityConfig.java` as
applicable. Do not loosen CORS or disable security simply to make a
request succeed.

For authenticated routes, follow the token format expected by the
configured Spring Security and JWT implementation. Never store or log
passwords, JWT secrets, or other sensitive credentials.

## Seed Data and Static Resources

-   `config/DataSeeder.java` contains application seeding logic.
-   `resources/db/brands_logo_seed.sql` contains SQL seed data related
    to brand logos.
-   `config/StaticResourceConfig.java` configures static-resource
    handling.

Check these files before rerunning seed operations or changing image
paths, especially when using a shared or production database.

## Tests

The current test tree contains:

-   `EcommerceBackendApplicationTests.java`
-   `UserServiceTest.java`
-   `security/AuthSecurityTest.java`

Run the tests from the repository folder:

``` powershell
.\mvnw.cmd test
```

Review test output and the active datasource configuration before
interpreting a test failure. Some tests may require a specific test
profile or datasource setup.

## Development Workflow

1.  Confirm the frontend requirement and inspect the existing controller
    and service.
2.  Reuse an existing API when it already meets the requirement.
3.  Change the service/repository only when the current implementation
    needs it.
4.  Add a new endpoint only when no suitable API exists.
5.  Test the endpoint with the expected authentication, request body,
    and database.
6.  Run relevant tests and inspect `git diff` before committing.

## Security Notes

-   Never commit database passwords, mail credentials, JWT secrets, or
    production environment values.
-   Do not return password hashes or raw passwords in API responses.
-   Keep authentication and authorization enabled for protected routes.
-   Use least-privilege database credentials.
-   Treat the H2 in-memory configuration as a local/testing option, not
    persistent storage.
-   Review seeders carefully before running against a shared database.
-   Avoid logging passwords, authorization headers, tokens, or other
    sensitive user data.

## Author

**Gunasekaran S.**

GitHub: [gunasekarsv45-ops](https://github.com/gunasekarsv45-ops)
