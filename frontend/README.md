# 🛍️ Amihive E-Commerce & Luxury Horology Platform

A modern, high-performance, enterprise-grade e-commerce ecosystem built with **React 19**, **Vite 6**, **React Router 7**, **Framer Motion**, **GSAP**, and **Tailwind CSS v4**.

Amihive provides an **Omnichannel Operations & Administration Suite** paired with a **Bespoke Luxury Horology Customer Storefront**—delivering end-to-end capabilities spanning catalog curations, real-time multi-tier inventory and supply chain tracking, order dispatch and RMA workflows, customer analytics, cart manifests, and self-service order tracking and returns.

---

## 🏛️ System Architecture & Portals

The application features role-governed routing (`AuthRoute.jsx`, `PermissionGuard.jsx`), a global maintenance gate (`MaintenanceGate.jsx`), and dynamic route dispatchers serving two unified portals:

```text
                                  ┌─────────────────────────────┐
                                  │      Amihive Platform       │
                                  └──────────────┬──────────────┘
                                                 │
                      ┌──────────────────────────┴──────────────────────────┐
                      ▼                                                     ▼
        ┌───────────────────────────┐                         ┌───────────────────────────┐
        │  👑 Admin Operations      │                         │  ⌚ Customer Storefront   │
        │  (Role: ADMIN / STAFF)    │                         │  (Role: USER / Public)    │
        └─────────────┬─────────────┘                         └─────────────┬─────────────┘
                      │                                                     │
       ├── Executive Dashboard (/dashboard)                  ├── Atelier Showcase (/home)
       ├── Orders & Dispatches (/orders)                     ├── Curated Catalogue (/products, /catalogue)
       │    ├── Order Creation (/orders/create)              ├── Product Inspection (/product/:id)
       │    └── Order Editor (/orders/edit/:id)              ├── Cart Manifest & Checkout (/cart)
       ├── Returns & RMA Workflow (/returns)                 ├── Self-Service Order Tracking (/track/:id)
       │    └── Return RMA Creation (/returns/create)        ├── Self-Service Returns (/return/:id)
       ├── Multi-Tier Inventory & POs (/inventory)           ├── Self-Service Cancellation (/cancel/:id)
       │    ├── Stock & Batch Allocations                    ├── Help & FAQ Center (/help, /faq)
       │    ├── Vendor Directory                             └── Client Account Hub (/profile, /account)
       │    ├── Purchase Orders (POs)                             ├── Private Vault Wishlist
       │    └── Bills & Accounts Payable                          ├── Order History & Invoices (/my-orders)
       ├── Catalog Management (/products)                         ├── Address Book (/addresses)
       │    ├── Products (/products, /products/add)               ├── Payments & Wallet (/wallet)
       │    ├── Categories (/categories, /categories/add)         ├── Coupons & Rewards (/rewards)
       │    ├── Brands Management (/brands, /brands/add)          ├── Notification Preferences (/notifications)
       │    └── Variants Management (/variants)                   └── Security & Access Keys (/security)
       ├── Customers Directory (/customers)
       ├── Customer Cohorts & Segments (/segments)
       ├── Marketing & Banners (/banners, /banners/add)
       ├── Promotional Coupons (/coupons, /coupons/add)
       ├── Verified Customer Reviews (/reviews)
       ├── Customer Inquiries & Queries (/customer-queries)
       ├── Legal & FAQ Content Manager (/legal-faqs)
       ├── RBAC & Admin Users (/admin-users, /roles-permissions)
       ├── Finance & Payment Settlements (/payments)
       ├── Analytics & Intelligence Hub (/analytics)
       └── System Settings & Integrations (/settings, /integrations)
```

---

## ✨ Key Features & Capabilities

### 👑 1. Admin Operations Suite (`src/pages/Admin/` & `src/components/Admin/`)

- 📊 **Executive Dashboard (`Dashboard.jsx`)**: Real-time sales velocity, revenue trends, category breakdown, interactive low stock monitors, store health status, and live transaction activity.
- 📦 **Orders Management (`Orders.jsx`, `OrderUpdatePage.jsx`, `OrderFormPage.jsx`)**:
  - Live dispatch pipeline with status filters (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).
  - Dedicated full-page **Order Update Page** (`/orders/edit/:id`) with editable line items, customer details, and price recalculations.
  - Quick status transition modal with delivery partner tracking inputs.
  - Printable invoices, CSV export, customer metadata inspection drawers, and bulk processing actions.
- 🔄 **Returns & RMA Workflow (`Returns.jsx`, `ReturnFormPage.jsx`)**:
  - 6-stage lifecycle tracking (`Pending`, `Approved`, `Pickup Scheduled`, `Received`, `Refunded`, `Rejected`).
  - Slide-out return inspection drawer with product condition assessment and tracking history.
  - Return status update modals and formal rejection caution dialogs with justification notes.
- 🏬 **Multi-Tier Inventory & Supply Chain (`Inventory.jsx`)**:
  - **Stock & Batches**: Stock allocation tracking (Available vs. Reserved), automated low-stock reorder thresholds, supplier traceability, and stock adjustment dialogs with deep-linking from products.
  - **Vendors Directory**: Vendor registry, contact details, payment terms, and vendor KPI metrics.
  - **Purchase Orders (POs)**: Complete purchase order lifecycle, itemized line entries, PO returns, and discount handling.
  - **Bills & Payables**: Supplier invoice tracking, payment status reconciliation, and automated subtotal/tax computing.
- 🏷️ **Comprehensive Product & Catalog Control**:
  - **Products (`ProductManagement.jsx`, `ProductFormPage.jsx`)**: Multi-KPI metric cards, batch CSV import/export, drag-and-drop media upload dropzone with thumbnail previews, and full-page add/edit forms.
  - **Categories & Subcategories (`CategoryManagement.jsx`, `CategoryFormPage.jsx`)**: Tree hierarchy navigation, category badge images, storefront showcase synchronization, and inventory integration.
  - **Brands Management (`BrandsManagement.jsx`, `BrandFormPage.jsx`)**: Brand registry with KPI metrics, logo uploads, and catalog filtering.
  - **Variants Management (`VariantsManagement.jsx`)**: SKU, color, size, case material, and calibre variant matrix controls.
- 👥 **Customer Intelligence & Support**:
  - **Customer Registry (`CustomerManagement.jsx`, `CustomerFormPage.jsx`)**: Complete customer registry, lifetime spend tracking, segment tagging, and an interactive choropleth vector world map (`CustomersByLocation.jsx`).
  - **Segment Engine (`SegmentsManagement.jsx`)**: RFM audience segmentation, top-tier cohort analysis, interactive segment creation, and side drawers.
  - **Customer Queries Desk (`CustomerQueriesManagement.jsx`)**: Support tickets, inquiry classification, reply dispatch, and status tracking.
- 🎟️ **Marketing, Banners & Coupons**:
  - **Promotional Coupons (`CouponsManagement.jsx`, `CouponFormPage.jsx`)**: Discount coupon engine with usage progress meters, discount type distributions (percentage vs. fixed), single-date and range pickers with strict validation, and exportable ledgers.
  - **Banners Management (`BannersManagement.jsx`, `BannerFormPage.jsx`)**: Active banner visual previews, placement simulations, 4-pillar banner resolvers, and Cloudinary/local asset linkers.
  - **Reviews Moderation (`ReviewsManagement.jsx`)**: Customer sentiment scoring, review status approvals, star rating distribution, and flag handling.
- 🔐 **Governance, RBAC & Security**:
  - **Admin Users (`AdminUserManagement.jsx`, `AdminUserFormPage.jsx`)**: Team member provisioning, profile management, and account status toggles.
  - **Roles & Permissions (`RolesPermissionsManagement.jsx`, `RoleFormPage.jsx`)**: Granular permission matrix across modules, read/write/delete capabilities, and role enforcement via `PermissionGuard`.
- 💳 **Finance, Payments & Settlements (`PaymentsManagement.jsx`)**: Gateway settlements, transaction reconciliation, payment method analytics, and chargeback monitoring.
- 📈 **Analytics & Performance (`AnalyticsManagement.jsx`)**: Conversion funnels, customer acquisition metrics, and cohort retention.
- ⚙️ **Settings, Legal & Integrations**:
  - **Store Settings & Maintenance (`SettingsManagement.jsx`)**: Store profile, currency formats, tax rates, and an emergency **Maintenance Mode Toggle** gating storefront traffic.
  - **Legal & FAQs (`LegalFaqsManagement.jsx`)**: Dynamic terms of service, privacy policies, return policies, and FAQ knowledgebase management.
  - **Integrations (`IntegrationManagement.jsx`)**: Webhooks, third-party logistics APIs, payment gateway webhooks, and communication channels.

---

### ⌚ 2. Customer Storefront & Luxury Horology (`src/pages/Customer/` & `src/components/Customer/`)

- 🏛️ **Atelier Home (`Home.jsx`)**:
  - Immersive hero section with animated timepieces, smooth GSAP transitions, and interactive strap ribbons.
  - Dynamic `ResizeObserver` header height measurement ensuring precise spacing between fixed navigation, hero banners, and skeleton loaders.
  - Curated horological collections, brand marquees, maker stories, flash deals, and craft highlights.
  - Master customer layout integrating **`CustomerHeader`** and **`MasterFooter`**.
- 🔍 **Curated Catalogue (`ProductList.jsx`)**:
  - Dynamic calibre filters (Automatic, Field & Tactical, Titanium, Flyer GMT).
  - Price brackets, case sizes, complication selectors, and sorting options.
  - Instant toggle between detailed showcase grid cards and concise list views.
- 💎 **Product Overview & Inspection (`ProductOverview.jsx`)**:
  - High-resolution watch gallery with multiple viewing angles and zoom inspection.
  - Deep-dive technical specifications (calibre frequency, jewel count, power reserve, water resistance).
  - Strap selector, artisan craftsmanship story, customer reviews, and sticky purchase action bar.
- 🛒 **Cart Manifest & Checkout (`Cart.jsx`)**:
  - Precision line-item management with real-time price calculation and allocation reserve guarantee.
  - Fully-insured courier transit calculations, promotional coupon application, and saved-for-later staging.
  - Multi-step checkout modal (`CheckoutFlowModal.jsx`) handling address selection, delivery options, and payment gateway flow.
- 🚚 **Self-Service Order Tracking, Returns & Cancellation**:
  - **Track Order (`trackorder.jsx` / `/track/:orderId`)**: Step-by-step visual dispatch timeline, courier tracking numbers, and package status.
  - **Return Order (`returnorder.jsx` / `/return/:orderId`)**: Item selection, condition documentation, pickup scheduling, and RMA generation.
  - **Cancel Order (`cancelorder.jsx` / `/cancel/:orderId`)**: Instant order cancellation with reason capture and refund processing.
- 🤍 **Private Vault Wishlist (`Wishlist.jsx`)**:
  - Vault curation with live status badges (`Allocated`, `Vault Secured`, `Limited Ed.`).
  - Category filtration tabs, vault valuation gauge (`WishlistVaultHero.jsx`), and one-click batch transfer to cart manifest.
- 👤 **Client Account Hub (`Profile.jsx`, `AccountOverview.jsx`)**:
  - **Account Overview**: Recent orders snapshot, quick navigation tiles, recommended timepieces, and concierge support.
  - **My Orders (`Orders.jsx`)**: Complete order archive, status filters, printable invoices, and tracking links.
  - **Manage Addresses (`Addresses.jsx`)**: Saved shipping and billing addresses with default selectors.
  - **Payments & Wallet (`Payments.jsx`)**: Saved credit/debit cards, UPI handles, and transaction history.
  - **Coupons & Rewards (`Coupons.jsx`)**: Available discount vouchers, reward points balance, and expiry countdowns.
  - **Notification Preferences (`Notifications.jsx`)**: Granular email, SMS, and push notification toggles.
  - **Login & Security (`Security.jsx`)**: Password change, two-step verification, active device sessions, and account management.
- ❓ **Help & FAQ Center (`HelpAndFaq.jsx` / `/help`, `/faq`)**: Interactive searchable FAQ repository, categorized help topics, and direct support contact triggers.

---

### 🛡️ 3. Authentication, Compliance & Security (`src/pages/auth/`)

- 🔑 **Secure Authentication**:
  - Responsive **Login** and **Signup** interfaces with password visibility toggles and active validation states.
  - Password recovery workflow via **ForgotPassword** and **ResetPassword** with secure token validation.
  - Automatic session storage persistence (`amihive_auth`) with token management and role hydration.
- 📜 **Terms & Conditions Governance**:
  - Integrated *"I agree to Terms and Conditions"* checkbox with real-time form validation.
  - Dedicated **`TermsModal`** component rendered with luxury brand styling (`#123B3A` and `#C7A66A` accents).
  - Comprehensive e-commerce legal terms covering authentic horology guarantees, pricing, 7-day in-home inspection windows, 256-bit escrow vault security, and platform liability.
- 🚧 **Storefront Maintenance Gate**:
  - Dynamic maintenance mode driven by `MaintenanceContext.jsx` and enforced via `MaintenanceGate.jsx`.
  - When enabled by an administrator, customer routes display an elegant maintenance screen while admin personnel retain uninterrupted operational access.

---

### ⚡ 4. Master Skeleton Loaders & Transition System

Both the Admin and Customer portals utilize high-fidelity skeleton loaders (`MasterSkeletonLoader.jsx` in Admin and Customer Universal components) to provide zero-layout-shift Suspense fallbacks during code-split chunk loading:

| Skeleton Template | Target Page / Route | Visual Layout Structure |
| :--- | :--- | :--- |
| `admin-dashboard` | `/dashboard` | Metrics row, revenue charts, low stock grid, activity log. |
| `admin-orders` | `/orders`, `/orders/edit/:id` | Filter tabs, KPI metrics, 44px data table with action buttons. |
| `admin-returns` | `/returns` | Status filters, RMA table, inspection card placeholders. |
| `admin-inventory` | `/inventory` | 4-tab bar (Stock, Vendors, POs, Bills), KPI cards, table grid. |
| `admin-products` | `/products`, `/brands`, `/variants` | Category tree, metric tiles, product card grid / data table. |
| `admin-categories` | `/categories` | Category tree rows, image thumbnails, hierarchy lines. |
| `admin-customers` | `/customers`, `/segments` | KPI summary cards, world map placeholder, customer data table. |
| `admin-banners` | `/banners` | Banner aspect-ratio preview cards, placement simulation boxes. |
| `admin-coupons` | `/coupons` | Voucher cards, usage progress meters, date filters. |
| `admin-reviews` | `/reviews` | Sentiment breakdown gauge, review cards with star ratings. |
| `admin-users` | `/admin-users`, `/roles-permissions` | User list rows, permission matrix grid checkboxes. |
| `admin-payments` | `/payments` | Financial metrics, settlement ledger, payment method charts. |
| `admin-settings` | `/settings`, `/legal-faqs`, `/customer-queries` | Settings tabs, form inputs, toggle switches, FAQ accordions. |
| `home` | `/home` | Hero carousel, category ribbon scroller, collection showcases. |
| `catalogue` | `/products`, `/catalogue` | Filter sidebar, sort bar, high-resolution product cards. |
| `product-details` | `/product/:id` | Multi-image gallery, calibre tech specs, sticky buy box. |
| `cart` | `/cart` | Line items table, transit estimator, order summary ledger. |
| `profile` | `/profile`, `/account-overview` | Profile banner, account tabs, order cards, form fields. |
| `track-order` | `/track`, `/return`, `/cancel` | Step-by-step progress stepper, status cards, action buttons. |

---

## 🛠️ Technology Stack

| Layer | Tools & Libraries | Installed Version |
| :--- | :--- | :--- |
| **Frontend Framework** | React + React DOM | `^19.2.8` |
| **Build System** | Vite + `@vitejs/plugin-react` | `^6.4.3` |
| **Routing** | React Router DOM | `^7.18.2` |
| **Animation & Motion** | Framer Motion & GSAP | `framer-motion ^13.1.1`, `gsap ^3.15.0` |
| **HTTP Client** | Axios | `^1.20.0` |
| **Vector Maps & Data Viz** | `react-simple-maps` | `^3.0.0` |
| **Styling Engine** | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` |
| **Icon Libraries** | React Icons (`fi`, `fa`, `tb`, `io5`, `bi`, `lu`) | `^5.7.0` |
| **Typography** | Google Fonts: **Manrope** (Modern UI), **Playfair Display** (Luxury Horology Serif) | CDN Hosted |

---

## 📁 Project Directory Structure

```text
amihive-ecom-admin/
├── src/
│   ├── auth/                             # Route guards & access controls
│   │   ├── AuthRoute.jsx                 # Role-based route gate (ADMIN / USER / Public)
│   │   └── PermissionGuard.jsx           # Module-level RBAC permission checker
│   ├── components/                       # Modular UI Components
│   │   ├── Admin/                        # Admin Portal Component Modules
│   │   │   ├── AdminUsers/               # User list & form dialogs
│   │   │   ├── Analytics/                # Sales, conversion & cohort charts
│   │   │   ├── Banners/                  # Banner previewers & placement simulators
│   │   │   ├── Brands/                   # Brand cards, modals & KPI widgets
│   │   │   ├── Categories/               # Category tree hierarchy & creation modals
│   │   │   ├── Coupons/                  # Discount progress meters & ledger tables
│   │   │   ├── CustomerQueries/          # Customer support inquiry desk
│   │   │   ├── Customers/                # Customer table & vector world map
│   │   │   ├── Dashboard/                # Executive dashboard charts & metric widgets
│   │   │   ├── Integrations/             # Webhook cards & connection drawers
│   │   │   ├── Inventory/                # Stock, Vendors, Purchase Orders & Bills tabs
│   │   │   ├── LegalFaqs/                # Legal documents & FAQ editors
│   │   │   ├── Orders/                   # Orders table, invoice generator & status modals
│   │   │   ├── Payments/                 # Financial settlement ledgers
│   │   │   ├── Products/                 # Product cards, table views & upload zones
│   │   │   ├── Returns/                  # RMA table, return status modal & drawer
│   │   │   ├── Reviews/                  # Review cards, sentiment scores & flag actions
│   │   │   ├── RolesPermissions/         # Granular RBAC permission matrix
│   │   │   ├── Segments/                 # RFM cohort cards & segment filters
│   │   │   ├── Settings/                 # Store configuration & maintenance toggle
│   │   │   ├── Universal/                # AdminLayout, AdminSidebar, AdminTopbar, MasterSkeletonLoader
│   │   │   └── Variants/                 # Variant matrices (SKU, size, color, calibre)
│   │   └── Customer/                     # Customer Storefront Component Modules
│   │       ├── Universal/                # CustomerLayout, CustomerHeader, MasterFooter, MaintenanceGate
│   │       ├── Home/                     # Hero carousel, maker stories, flash deals, marquee
│   │       ├── Cart/                     # Cart items list, summary ledger, checkout flow modal
│   │       ├── ProductList/              # Catalogue filters, calibre selector, product grids
│   │       ├── ProductOverview/          # Watch gallery, technical specs, craftsmanship stories
│   │       ├── Wishlist/                 # Private vault hero gauge, wishlist cards
│   │       ├── AccountOverview/          # Dashboard tiles, order snapshots, recommendations
│   │       ├── Orders/                   # Customer order list, tracking modal, invoice view
│   │       ├── Addresses/                # Saved addresses grid & address entry form
│   │       ├── Payments/                 # Saved cards, UPI accounts & wallet ledger
│   │       ├── Coupons/                  # Active vouchers, reward cards & usage status
│   │       ├── Notifications/            # Notification preferences table
│   │       └── Security/                 # Password updates, 2FA setup, active sessions
│   ├── config/
│   │   └── api.js                        # Centralized REST API endpoint constants
│   ├── context/                          # Specialized State Management Providers (25+ Contexts)
│   │   ├── AuthContext.jsx               # Current user, login, logout, token persistence
│   │   ├── MaintenanceContext.jsx        # Storefront maintenance mode toggle state
│   │   ├── StoreHealthContext.jsx        # API latency, server status & uptime checks
│   │   ├── CartContext.jsx               # Cart line items, quantities & discounts
│   │   ├── CheckoutFlowContext.jsx       # Multi-step checkout state & order payload
│   │   ├── HeaderFooterContext.jsx       # Dynamic header/footer visibility & height sync
│   │   ├── HelpContext.jsx               # Helpdesk search & FAQ knowledgebase
│   │   └── Admin*Context.jsx             # Admin module contexts (Orders, Inventory, Products, etc.)
│   ├── pages/
│   │   ├── Admin/                        # Enterprise Management Views & Full-Page Forms
│   │   │   ├── dashboard/                # Dashboard.jsx
│   │   │   ├── orders/                   # Orders.jsx, OrderFormPage.jsx, OrderUpdatePage.jsx
│   │   │   ├── returns/                  # Returns.jsx, ReturnFormPage.jsx
│   │   │   ├── inventory/                # Inventory.jsx (Stock, Vendors, POs, Bills)
│   │   │   ├── products/                 # ProductManagement.jsx, ProductFormPage.jsx
│   │   │   ├── categories/               # CategoryManagement.jsx, CategoryFormPage.jsx
│   │   │   ├── brands/                   # BrandsManagement.jsx, BrandFormPage.jsx
│   │   │   ├── variants/                 # VariantsManagement.jsx
│   │   │   ├── customers/                # CustomerManagement.jsx, CustomerFormPage.jsx
│   │   │   ├── segments/                 # SegmentsManagement.jsx
│   │   │   ├── banners/                  # BannersManagement.jsx, BannerFormPage.jsx
│   │   │   ├── coupons/                  # CouponsManagement.jsx, CouponFormPage.jsx
│   │   │   ├── reviews/                  # ReviewsManagement.jsx
│   │   │   ├── customer-queries/         # CustomerQueriesManagement.jsx
│   │   │   ├── legal-faqs/               # LegalFaqsManagement.jsx
│   │   │   ├── admin-users/              # AdminUserManagement.jsx, AdminUserFormPage.jsx
│   │   │   ├── roles-permissions/        # RolesPermissionsManagement.jsx, RoleFormPage.jsx
│   │   │   ├── payments/                 # PaymentsManagement.jsx
│   │   │   ├── analytics/                # AnalyticsManagement.jsx
│   │   │   ├── settings/                 # SettingsManagement.jsx
│   │   │   ├── integrations/             # IntegrationManagement.jsx
│   │   │   └── errorpages/               # AdminNotFound404.jsx
│   │   ├── auth/                         # Authentication Views
│   │   │   ├── Login.jsx                 # Secure Login with terms validation
│   │   │   ├── Signup.jsx                # Client registration
│   │   │   ├── ForgotPassword.jsx        # Password reset initiation
│   │   │   └── ResetPassword.jsx         # Token-verified password reset
│   │   └── Customer/                     # Client-Facing Storefront Views
│   │       ├── home/                     # Home.jsx (Hero carousel & collections)
│   │       ├── products/                 # ProductList.jsx, ProductOverview.jsx
│   │       ├── cart/                     # Cart.jsx
│   │       ├── TrackOrder/               # trackorder.jsx
│   │       ├── ReturnOrder/              # returnorder.jsx
│   │       ├── CancelOrder/              # cancelorder.jsx
│   │       ├── help/                     # HelpAndFaq.jsx
│   │       ├── account/                  # Profile.jsx, AccountOverview.jsx, Wishlist.jsx, etc.
│   │       └── errorpages/               # 404.jsx
│   ├── services/                         # API Client Layer
│   │   ├── Admin/                        # adminOrderService, adminInventoryService, adminProductService, etc.
│   │   ├── Customer/                     # orderService, cartService, checkoutService, wishlistService, etc.
│   │   └── auth/                         # Authentication & token services
│   ├── utils/                            # Shared formatting, validation & role helpers
│   ├── App.jsx                           # Central Application Router & Dynamic Dispatcher
│   ├── index.css                         # Global Design System Tokens & Tailwind Directives
│   └── main.jsx                          # React DOM Root Bootstrap
├── public/                               # Static logos, icons & redirects
├── E-commerce_backend/                   # Spring Boot Enterprise REST API (Optional full-stack)
├── package.json                          # Dependencies & NPM scripts
├── vite.config.js                        # Vite configuration with Tailwind CSS plugin
├── run-backend.bat                       # One-click Windows launcher for backend
└── run-frontend.bat                      # One-click Windows launcher for frontend
```

---

## 🚀 Getting Started

### 📋 Prerequisites

Ensure you have the following installed on your machine:

#### Frontend
- **Node.js**: `>= 18.0.0` (Recommended: `20.x` LTS or higher)
- **npm**: `>= 9.0.0` (comes bundled with Node.js)

#### Backend (Optional / Full-Stack Development)
- **Java JDK**: `17` or later (e.g. Eclipse Temurin 17 / OpenJDK 17)
- **PostgreSQL**: `>= 14` (running locally on default port `5432`)
- **Maven**: `3.8+` (or use the included Maven wrapper `./mvnw` / `mvnw.cmd`)

---

## ⚙️ Environment Configuration

### 1. Frontend Configuration
Create a `.env` file in the project root directory:

```bash
# On Linux / macOS / Git Bash:
cp .env.example .env

# On Windows (PowerShell):
Copy-Item .env.example .env

# On Windows (CMD):
copy .env.example .env
```

Ensure `.env` contains your backend API URL (default backend port is `8585`):
```env
VITE_API_BASE_URL=http://localhost:8585/api
VITE_API_ORIGIN=http://localhost:8585
```

### 2. Backend Configuration (For Full-Stack Run)
If running the Spring Boot backend (`E-commerce_backend`), set up its configuration:

```bash
cd E-commerce_backend
cp .env.example .env
```

Ensure database credentials and port are configured in `E-commerce_backend/.env` or `application.properties`:
```properties
server.port=8585
spring.datasource.url=jdbc:postgresql://localhost:5432/amihive_ecom
spring.datasource.username=postgres
spring.datasource.password=your_password_here
```

---

## 🏃‍♂️ How to Run (Development Mode)

### ⚡ Quick Start with Windows Batch Launchers
For Windows environments, convenient one-click launcher scripts are provided in the root directory:
- **Run Backend**: Double-click `run-backend.bat` (or execute `.\run-backend.bat` in terminal)
- **Run Frontend**: Double-click `run-frontend.bat` (or execute `.\run-frontend.bat` in terminal)

---

### 💻 Manual Step-by-Step Run

#### 1. Running the Frontend (Vite + React)
From the root folder:

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the Vite development server with Hot Module Replacement (HMR)
npm run dev
```

The frontend development server will start at:
👉 **`http://localhost:5173`**

#### 2. Running the Backend (Spring Boot REST API)
Open a separate terminal and navigate to the backend directory:

- **On Windows (PowerShell / Command Prompt):**
  ```cmd
  cd E-commerce_backend
  .\mvnw.cmd spring-boot:run
  ```

- **On macOS / Linux:**
  ```bash
  cd E-commerce_backend
  ./mvnw spring-boot:run
  ```

The REST API backend will start at:
👉 **`http://localhost:8585`** (API Base: `http://localhost:8585/api`)

---

## 🔨 How to Build (Production)

### 1. Building the Frontend
To compile, bundle, and minify the React application for production:

```bash
npm run build
```

- Vite outputs optimized production assets into the **`build/`** directory.
- JavaScript, CSS, and SVG/image assets are tree-shaken and fingerprinted for high-performance caching.

### 2. Building the Backend
To package the Spring Boot backend into an executable, standalone `.jar` file:

- **On Windows:**
  ```cmd
  cd E-commerce_backend
  .\mvnw.cmd clean package -DskipTests
  ```

- **On macOS / Linux:**
  ```bash
  cd E-commerce_backend
  ./mvnw clean package -DskipTests
  ```

The compiled standalone JAR will be located at:
📦 **`E-commerce_backend/target/ecommerce-backend-0.0.1-SNAPSHOT.jar`**

### 3. Building Backend Docker Image (Optional)
A `Dockerfile` is included in `E-commerce_backend/` for containerized environments:

```bash
cd E-commerce_backend
docker build -t amihive-backend:latest .
```

---

## 🚀 How to Run the Production Build

### 1. Running Frontend Production Build

#### Method A: Vite Preview Server (Quick Verification)
To test and preview the production build locally exactly as it will run in production:

```bash
npm run preview
```
The preview server will launch at:
👉 **`http://localhost:4173`**

#### Method B: Local Static Server (`serve`)
You can use Node's `serve` package to test serving the static `build/` directory:

```bash
npx serve -s build -l 5173
```

#### Method C: Production Web Server Deployment
Deploy the contents of the generated **`build/`** folder to any static hosting service or web server:
- **Nginx / Apache**: Point the root directive to `/path/to/amihive-ecom-admin/build` with SPA fallback rules (`try_files $uri $uri/ /index.html;`).
- **Cloud Hosting**: Vercel, Netlify, Cloudflare Pages, AWS S3 + CloudFront, or Firebase Hosting.

---

### 2. Running Backend Production Build

#### Method A: Direct JAR Execution
Run the packaged JAR with the Java 17+ runtime:

```bash
cd E-commerce_backend
java -jar target/ecommerce-backend-0.0.1-SNAPSHOT.jar
```

You can pass environment variables or system properties at runtime if needed:
```bash
java -Dserver.port=8585 -Dspring.datasource.url=jdbc:postgresql://localhost:5432/amihive_ecom -jar target/ecommerce-backend-0.0.1-SNAPSHOT.jar
```

#### Method B: Running with Docker
```bash
docker run -d -p 8585:8080 --name amihive-backend amihive-backend:latest
```

---

## 🌐 Network & Port Reference

| Service | Port | Description | Default URL |
| :--- | :--- | :--- | :--- |
| **Frontend (Dev)** | `5173` | Vite Hot-Reloading Development Server | `http://localhost:5173` |
| **Frontend (Preview)**| `4173` | Vite Production Preview Server | `http://localhost:4173` |
| **Backend API** | `8585` | Spring Boot REST API | `http://localhost:8585/api` |
| **PostgreSQL Database**| `5432` | Relational Database | `localhost:5432/amihive_ecom` |

---

## 🔐 Authentication & Backend Integration

The frontend seamlessly connects to the backend API (`http://localhost:8585/api` by default).

- **Environment Override**: Set `VITE_API_BASE_URL` in your `.env` file to customize the backend endpoint.
- **Registration**: Submits `name`, `email`, `password`, and `mobile` to `POST /api/users`. Registration defaults to client accounts (`USER`).
- **Authentication**: Authenticates with `POST /api/users/login`, fetches the active user profile via `GET /api/users/me`, and stores authentication state in `sessionStorage` under `amihive_auth`.
- **Role-Based Redirection**:
  - `ADMIN` or `STAFF` credentials redirect to the Operations Dashboard at `/dashboard`.
  - `USER` credentials redirect to the Atelier Storefront at `/home`.
- **Route Guard Protection**:
  - `AuthRoute.jsx` enforces authentication and role boundaries, redirecting unauthorized users.
  - `PermissionGuard.jsx` verifies granular page-level permissions for administrative staff before rendering operational modules.

---

## 📜 Available Scripts Summary

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts the local Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | Compiles and minifies the complete project into production-ready output in `build/`. |
| `npm run preview` | Serves the production build locally to inspect production bundles. |
| `npm run lint` | Runs ESLint across the codebase to ensure code quality and consistency. |

---

## 🛠️ Troubleshooting & FAQs

- **Backend connection failed (Network Error / CORS)**:
  - Verify that the backend is active on port `8585` (`http://localhost:8585/api`).
  - Verify your `.env` file has `VITE_API_BASE_URL=http://localhost:8585/api`.
  - Restart the Vite dev server (`npm run dev`) after modifying `.env`.
- **Port 5173 or 8585 already in use**:
  - On Windows: Run `netstat -ano | findstr :5173` and terminate the occupying PID with `taskkill /PID <PID> /F`.
- **Clean Node dependencies reinstallation**:
  - If you encounter dependency issues:
    ```bash
    rm -rf node_modules package-lock.json
    npm install
    ```

---

## 🎨 Design System & Color Tokens

The UI combines high-contrast enterprise clarity with luxury horological styling:

- **Atelier Deep Forest**: `#123B3A` / `#0D2D2C`
- **Atelier Rich Emerald**: `#34745F`
- **Horology Accents & Gold**: `#C7A66A` / `#D4AF37`
- **Admin Navy**: `#004094`
- **Admin Accent Blue**: `#0056C3`
- **High-Contrast Typography**: `#191B23`
- **Surface Background**: `#FAF8FF` / `#F9F9FB`
- **Component Borders**: `#EDEDF8` / `rgba(0, 0, 0, 0.08)`
- **Font Families**: `Manrope` (Sans UI) & `Playfair Display` (Luxury Serif)

---

## 📄 License & Intellectual Property

Private & Proprietary © **Amihive E-Commerce**. All rights reserved.
