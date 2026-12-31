import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminSkeletonLoader from './components/Admin/Universal/MasterSkeletonLoader';
import { MasterSkeletonLoader as CustomerSkeletonLoader } from './components/Customer/Universal';

// Lazy-loaded Admin Pages
const AdminDashboard = lazy(() => import('./pages/Admin/dashboard/Dashboard'));
const OrdersManagement = lazy(() => import('./pages/Admin/orders/Orders'));
const ReturnsManagement = lazy(() => import('./pages/Admin/returns/Returns'));
const InventoryManagement = lazy(() => import('./pages/Admin/inventory/Inventory'));
const ProductsManagement = lazy(() => import('./pages/Admin/products/ProductManagement'));
const CategoriesManagement = lazy(() => import('./pages/Admin/categories/CategoryManagement'));
const SubCategoryManagement = lazy(() => import('./pages/Admin/subcategories/SubCategoryManagement'));
const BrandsManagement = lazy(() => import('./pages/Admin/brands/BrandsManagement'));
const VariantsManagement = lazy(() => import('./pages/Admin/variants/VariantsManagement'));
const CustomersManagement = lazy(() => import('./pages/Admin/customers/CustomerManagement'));
const SegmentsManagement = lazy(() => import('./pages/Admin/segments/SegmentsManagement'));
const BannersManagement = lazy(() => import('./pages/Admin/banners/BannersManagement'));
const CouponsManagement = lazy(() => import('./pages/Admin/coupons/CouponsManagement'));
const ReviewsManagement = lazy(() => import('./pages/Admin/reviews/ReviewsManagement'));
const AnalyticsManagement = lazy(() => import('./pages/Admin/analytics/AnalyticsManagement'));
const SettingsManagement = lazy(() => import('./pages/Admin/settings/SettingsManagement'));
const IntegrationManagement = lazy(() => import('./pages/Admin/integrations/IntegrationManagement'));
const LegalFaqsManagement = lazy(() => import('./pages/Admin/legal-faqs/LegalFaqsManagement'));
const CustomerQueriesManagement = lazy(() => import('./pages/Admin/customer-queries/CustomerQueriesManagement'));
const AdminUserManagement = lazy(() => import('./pages/Admin/admin-users/AdminUserManagement'));
const RolesPermissionsManagement = lazy(() => import('./pages/Admin/roles-permissions/RolesPermissionsManagement'));
const PaymentsManagement = lazy(() => import('./pages/Admin/payments/PaymentsManagement'));

// Lazy-loaded Admin Form Pages
const ProductFormPage = lazy(() => import('./pages/Admin/products/ProductFormPage'));
const InventoryFormPage = lazy(() => import('./pages/Admin/inventory/InventoryFormPage'));
const CategoryFormPage = lazy(() => import('./pages/Admin/categories/CategoryFormPage'));
const BrandFormPage = lazy(() => import('./pages/Admin/brands/BrandFormPage'));
const BannerFormPage = lazy(() => import('./pages/Admin/banners/BannerFormPage'));
const CouponFormPage = lazy(() => import('./pages/Admin/coupons/CouponFormPage'));
const OrderFormPage = lazy(() => import('./pages/Admin/orders/OrderFormPage'));
const OrderUpdatePage = lazy(() => import('./pages/Admin/orders/OrderUpdatePage'));
const CustomerFormPage = lazy(() => import('./pages/Admin/customers/CustomerFormPage'));
const AdminUserFormPage = lazy(() => import('./pages/Admin/admin-users/AdminUserFormPage'));
const RoleFormPage = lazy(() => import('./pages/Admin/roles-permissions/RoleFormPage'));
const ReturnFormPage = lazy(() => import('./pages/Admin/returns/ReturnFormPage'));

// Lazy-loaded Auth Pages
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

// Lazy-loaded Customer Pages
const CustomerHome = lazy(() => import('./pages/Customer/home/Home'));
const Profile = lazy(() => import('./pages/Customer/account/Profile'));
const AccountOverview = lazy(() => import('./pages/Customer/account/AccountOverview'));
const Cart = lazy(() => import('./pages/Customer/cart/Cart'));
const Wishlist = lazy(() => import('./pages/Customer/account/Wishlist'));
const Orders = lazy(() => import('./pages/Customer/account/Orders'));
const Addresses = lazy(() => import('./pages/Customer/account/Addresses'));
const Payments = lazy(() => import('./pages/Customer/account/Payments'));
const Coupons = lazy(() => import('./pages/Customer/account/Coupons'));
const Notifications = lazy(() => import('./pages/Customer/account/Notifications'));
const Security = lazy(() => import('./pages/Customer/account/Security'));
const ProductOverview = lazy(() => import('./pages/Customer/products/ProductOverview'));
const ProductList = lazy(() => import('./pages/Customer/products/ProductList'));
const HelpAndFaq = lazy(() => import('./pages/Customer/help/HelpAndFaq'));
const TrackOrder = lazy(() => import('./pages/Customer/TrackOrder/trackorder'));
const ReturnOrder = lazy(() => import('./pages/Customer/ReturnOrder/returnorder'));
const CancelOrder = lazy(() => import('./pages/Customer/CancelOrder/cancelorder'));
const NotFound404 = lazy(() => import('./pages/Customer/errorpages/404'));
const AdminNotFound404 = lazy(() => import('./pages/Admin/errorpages/AdminNotFound404'));

import AuthRoute from './auth/AuthRoute';
import PermissionGuard from './auth/PermissionGuard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreHealthProvider } from './context/StoreHealthContext';
import { HelpProvider } from './context/HelpContext';
import { HeaderFooterProvider } from './context/HeaderFooterContext';
import CustomerLayout from './components/Customer/Universal/CustomerLayout';
import ProfileLayout from './components/Customer/Universal/ProfileLayout';
import AdminLayout from './components/Admin/Universal/AdminLayout';
import { homePathFor, isPanelRole, normalizeRole, readStoredSession } from './utils/roles';

import { MaintenanceProvider } from './context/MaintenanceContext';
import MaintenanceGate from './components/Customer/Universal/MaintenanceGate';

function getStoredRole() {
  const sessionRole = readStoredSession()?.role;
  if (sessionRole) return sessionRole;
  try {
    return JSON.parse(localStorage.getItem("amihive_auth") || "null")?.role || null;
  } catch {
    return null;
  }
}

/**
 * TopLevelRouteFallback renders an initial skeleton loader
 * while the initial lazy-loaded route chunk is being fetched.
 */
function TopLevelRouteFallback() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  if (
    ['/login', '/signup', '/forgot-password', '/forgotpassword', '/reset-password', '/resetpassword'].some((p) =>
      pathname.startsWith(p)
    )
  ) {
    return null;
  }
  const isPanel = isPanelRole(getStoredRole());
  if (isPanel) {
    const adminTemplate = (() => {
      if (pathname.startsWith('/orders')) return 'admin-orders';
      if (pathname.startsWith('/returns')) return 'admin-returns';
      if (pathname.startsWith('/inventory')) return 'admin-inventory';
      if (pathname.startsWith('/products') || pathname.startsWith('/brands') || pathname.startsWith('/variants') || pathname.startsWith('/subcategories') || pathname.startsWith('/sub-categories')) return 'admin-products';
      if (pathname.startsWith('/categories') || pathname.startsWith('/categorys')) return 'admin-categories';
      if (pathname.startsWith('/customers')) return 'admin-customers';
      if (pathname.startsWith('/segments')) return 'admin-segments';
      if (pathname.startsWith('/banners')) return 'admin-banners';
      if (pathname.startsWith('/coupons')) return 'admin-coupons';
      if (pathname.startsWith('/reviews')) return 'admin-reviews';
      if (pathname.startsWith('/admin-users')) return 'admin-users';
      if (pathname.startsWith('/roles-permissions')) return 'admin-roles';
      if (pathname.startsWith('/payments')) return 'admin-payments';
      if (pathname.startsWith('/analytics')) return 'admin-analytics';
      if (pathname.startsWith('/settings') || pathname.startsWith('/customer-queries') || pathname.startsWith('/legal-faqs')) return 'admin-settings';
      if (pathname.startsWith('/integrations')) return 'admin-integrations';
      return 'admin-dashboard';
    })();
    return <AdminSkeletonLoader loading={true} template={adminTemplate} />;
  }
  return <CustomerSkeletonLoader loading={true} template="home" />;
}

/**
 * PageTemplateWrapper renders the MasterSkeletonLoader based on the page template
 * for smooth route transitions and code-splitting Suspense fallbacks across the application.
 */
function PageTemplateWrapper({ template, children, duration = 750 }) {
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
      window.scrollTo(0, 0);
    }, duration);
    return () => clearTimeout(timer);
  }, [location.pathname, duration]);

  const storedRole = getStoredRole();
  const isPanel = isPanelRole(storedRole);

  const isAdminPath = [
    '/dashboard', '/subcategories', '/sub-categories', '/brands', '/variants', '/returns', '/inventory', '/customers',
    '/segments', '/banners', '/reviews', '/admin-users',
    '/roles-permissions', '/analytics', '/settings', '/customer-queries', '/legal-faqs', '/integrations',
    '/admin'
  ].some(path => location.pathname.startsWith(path)) || (
    ['/orders', '/products', '/payments', '/coupons', '/categories', '/categorys'].some(path => location.pathname.startsWith(path)) && isPanel
  ) || isPanel;

  const resolvedTemplate = (() => {
    if (location.pathname.startsWith('/orders') && !isPanel) return 'profile';
    if (location.pathname.startsWith('/payments') && !isPanel) return 'profile';
    if (location.pathname.startsWith('/coupons') && !isPanel) return 'profile';
    if ((location.pathname.startsWith('/categories') || location.pathname.startsWith('/categorys')) && isPanel) return 'admin-categories';
    if ((location.pathname.startsWith('/categories') || location.pathname.startsWith('/categorys')) && !isPanel) return 'catalogue';
    return template;
  })();

  const fallback = isAdminPath ? (
    <AdminSkeletonLoader loading={true} template={resolvedTemplate} />
  ) : (
    <CustomerSkeletonLoader loading={true} template={resolvedTemplate} />
  );

  return (
    <Suspense fallback={fallback}>
      {isAdminPath ? (
        <AdminSkeletonLoader loading={loading} template={resolvedTemplate}>
          {children}
        </AdminSkeletonLoader>
      ) : (
        <CustomerSkeletonLoader loading={loading} template={resolvedTemplate}>
          {children}
        </CustomerSkeletonLoader>
      )}
    </Suspense>
  );
}

function ProductsDispatcher() {
  if (isPanelRole(getStoredRole())) {
    return <PermissionGuard page="Products"><ProductsManagement /></PermissionGuard>;
  }
  return <ProductList />;
}

function OrdersDispatcher() {
  if (isPanelRole(getStoredRole())) {
    return <PermissionGuard page="Orders"><OrdersManagement /></PermissionGuard>;
  }
  return <Orders />;
}

function PaymentsDispatcher() {
  if (isPanelRole(getStoredRole())) {
    return <PermissionGuard page="Payments"><PaymentsManagement /></PermissionGuard>;
  }
  return <Payments />;
}

function CouponsDispatcher() {
  if (isPanelRole(getStoredRole())) {
    return <PermissionGuard page="Coupons"><CouponsManagement /></PermissionGuard>;
  }
  return <Coupons />;
}

function CategoriesDispatcher() {
  if (isPanelRole(getStoredRole())) {
    return <PermissionGuard page="Categories"><CategoriesManagement /></PermissionGuard>;
  }
  return <Navigate to="/products" replace />;
}

function UniversalAppLayout() {
  if (isPanelRole(getStoredRole())) {
    return <AdminLayout />;
  }
  return <CustomerLayout />;
}

function NotFoundDispatcher() {
  const location = useLocation();
  const storedRole = getStoredRole();
  const isPanel = isPanelRole(storedRole);
  const isAdminRoute =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/dashboard') ||
    [
      '/subcategories', '/sub-categories', '/brands', '/variants', '/returns', '/inventory', '/customers',
      '/segments', '/banners', '/reviews', '/admin-users',
      '/roles-permissions', '/analytics', '/settings', '/customer-queries', '/legal-faqs', '/integrations'
    ].some((path) => location.pathname.startsWith(path)) ||
    (['/categories', '/categorys'].some((path) => location.pathname.startsWith(path)) && isPanel);

  if (isPanel || isAdminRoute) {
    return <AdminNotFound404 />;
  }
  return <NotFound404 />;
}

function RootDispatcher() {
  const { currentUser, sessionReady } = useAuth();

  // Wait until the user is re-loaded from the server after a refresh
  if (!sessionReady) return null;

  const role = normalizeRole(currentUser?.role);
  const storageHasToken = Boolean(readStoredSession()?.token);

  if (currentUser?.token && storageHasToken && role) {
    return <Navigate to={homePathFor(role, currentUser.permissions)} replace />;
  }
  return <Navigate to="/home" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MaintenanceProvider>
          <StoreHealthProvider>
            <HeaderFooterProvider>
              <HelpProvider>
                <Suspense fallback={<TopLevelRouteFallback />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route element={<AuthRoute publicOnly />}>
                      <Route path="/login" element={<Suspense fallback={null}><Login /></Suspense>} />
                      <Route path="/signup" element={<Suspense fallback={null}><Signup /></Suspense>} />
                      <Route path="/forgot-password" element={<Suspense fallback={null}><ForgotPassword /></Suspense>} />
                      <Route path="/forgotpassword" element={<Suspense fallback={null}><ForgotPassword /></Suspense>} />
                    </Route>

                    {/* Public Password Reset Flow (Token authenticated) */}
                    <Route path="/reset-password" element={<Suspense fallback={null}><ResetPassword /></Suspense>} />
                    <Route path="/resetpassword" element={<Suspense fallback={null}><ResetPassword /></Suspense>} />

                    {/* Persistent Layout (AdminLayout for ADMIN/STAFF, CustomerLayout for USER) */}
                    <Route element={<UniversalAppLayout />}>
                      {/* MaintenanceGate: shows maintenance page to customers when admin enables Maintenance Mode */}
                      <Route element={<MaintenanceGate />}>
                        {/* ─────────────────────────────────────────────
                            Amazon-style Public Customer Routes (Free to browse & add to cart/wishlist)
                            ───────────────────────────────────────────── */}
                        <Route path="/home" element={<PageTemplateWrapper template="home"><CustomerHome /></PageTemplateWrapper>} />
                        <Route path="/catalogue" element={<PageTemplateWrapper template="catalogue"><ProductList /></PageTemplateWrapper>} />
                        <Route path="/collection" element={<PageTemplateWrapper template="catalogue"><ProductList /></PageTemplateWrapper>} />
                        <Route path="/products" element={<PageTemplateWrapper template="catalogue"><ProductsDispatcher /></PageTemplateWrapper>} />
                        <Route path="/categories" element={<PageTemplateWrapper template="categories"><CategoriesDispatcher /></PageTemplateWrapper>} />
                        <Route path="/categorys" element={<PageTemplateWrapper template="categories"><CategoriesDispatcher /></PageTemplateWrapper>} />
                        <Route path="/product/:id" element={<PageTemplateWrapper template="product-details"><ProductOverview /></PageTemplateWrapper>} />
                        <Route path="/product-overview" element={<PageTemplateWrapper template="product-details"><ProductOverview /></PageTemplateWrapper>} />
                        <Route path="/cart" element={<PageTemplateWrapper template="cart"><Cart /></PageTemplateWrapper>} />
                        <Route path="/help" element={<PageTemplateWrapper template="help"><HelpAndFaq /></PageTemplateWrapper>} />
                        <Route path="/faq" element={<PageTemplateWrapper template="help"><HelpAndFaq /></PageTemplateWrapper>} />
                        <Route path="/help-center" element={<PageTemplateWrapper template="help"><HelpAndFaq /></PageTemplateWrapper>} />
                        <Route path="/track" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />
                        <Route path="/track/:orderId" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />
                        <Route path="/trackorder" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />
                        <Route path="/trackorder/:orderId" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />
                        <Route path="/track-order" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />
                        <Route path="/track-order/:orderId" element={<PageTemplateWrapper template="track-order"><TrackOrder /></PageTemplateWrapper>} />

                        {/* ─────────────────────────────────────────────
                            Protected Customer Routes + Shared Account Routes with Persistent Sidebar
                            ───────────────────────────────────────────── */}
                        <Route element={<ProfileLayout />}>
                          <Route element={<AuthRoute role="USER" />}>
                            <Route path="/account" element={<PageTemplateWrapper template="profile"><AccountOverview /></PageTemplateWrapper>} />
                            <Route path="/account-overview" element={<PageTemplateWrapper template="profile"><AccountOverview /></PageTemplateWrapper>} />
                            <Route path="/profile" element={<PageTemplateWrapper template="profile"><Profile /></PageTemplateWrapper>} />
                            <Route path="/wishlist" element={<Navigate to="/profile?tab=wishlist" replace />} />
                            <Route path="/my-orders" element={<PageTemplateWrapper template="profile"><Orders /></PageTemplateWrapper>} />
                            <Route path="/addresses" element={<PageTemplateWrapper template="profile"><Addresses /></PageTemplateWrapper>} />
                            <Route path="/manage-addresses" element={<PageTemplateWrapper template="profile"><Addresses /></PageTemplateWrapper>} />
                            <Route path="/address" element={<PageTemplateWrapper template="profile"><Addresses /></PageTemplateWrapper>} />
                            <Route path="/wallet" element={<PageTemplateWrapper template="profile"><Payments /></PageTemplateWrapper>} />
                            <Route path="/payment-methods" element={<PageTemplateWrapper template="profile"><Payments /></PageTemplateWrapper>} />
                            <Route path="/payments-wallet" element={<PageTemplateWrapper template="profile"><Payments /></PageTemplateWrapper>} />
                            <Route path="/rewards" element={<PageTemplateWrapper template="profile"><Coupons /></PageTemplateWrapper>} />
                            <Route path="/coupons-rewards" element={<PageTemplateWrapper template="profile"><Coupons /></PageTemplateWrapper>} />
                            <Route path="/my-coupons" element={<PageTemplateWrapper template="profile"><Coupons /></PageTemplateWrapper>} />
                            <Route path="/notifications" element={<PageTemplateWrapper template="profile"><Notifications /></PageTemplateWrapper>} />
                            <Route path="/notification-preferences" element={<PageTemplateWrapper template="profile"><Notifications /></PageTemplateWrapper>} />
                            <Route path="/security" element={<PageTemplateWrapper template="profile"><Security /></PageTemplateWrapper>} />
                            <Route path="/login-security" element={<PageTemplateWrapper template="profile"><Security /></PageTemplateWrapper>} />
                            <Route path="/account-security" element={<PageTemplateWrapper template="profile"><Security /></PageTemplateWrapper>} />
                            <Route path="/orders/:id" element={<Navigate to="/profile?tab=orders" replace />} />
                          </Route>

                          {/* Dynamic Orders, Payments and Coupons Route (customer view shares ProfileLayout; admin view bypasses it) */}
                          <Route path="/orders" element={<PageTemplateWrapper template="admin-orders"><OrdersDispatcher /></PageTemplateWrapper>} />
                          <Route path="/payments" element={<PageTemplateWrapper template="admin-payments"><PaymentsDispatcher /></PageTemplateWrapper>} />
                          <Route path="/coupons" element={<PageTemplateWrapper template="admin-coupons"><CouponsDispatcher /></PageTemplateWrapper>} />
                        </Route>

                        {/* Non-sidebar protected customer routes (return/cancel have different layouts) */}
                        <Route element={<AuthRoute role="USER" />}>
                          <Route path="/return" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/return/:orderId" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/return-order" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/return-order/:orderId" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/returnorder" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/returnorder/:orderId" element={<PageTemplateWrapper template="track-order"><ReturnOrder /></PageTemplateWrapper>} />
                          <Route path="/cancel" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                          <Route path="/cancel/:orderId" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                          <Route path="/cancel-order" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                          <Route path="/cancel-order/:orderId" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                          <Route path="/cancelorder" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                          <Route path="/cancelorder/:orderId" element={<PageTemplateWrapper template="track-order"><CancelOrder /></PageTemplateWrapper>} />
                        </Route>
                      </Route>
                      {/* /MaintenanceGate - admin routes below are NOT gated */}

                      {/* Admin Routes: every page is wrapped in a PermissionGuard */}
                      <Route element={<AuthRoute role="ADMIN" />}>
                        <Route path="/dashboard" element={<PageTemplateWrapper template="admin-dashboard"><PermissionGuard page="Dashboard"><AdminDashboard /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/subcategories" element={<PageTemplateWrapper template="admin-categories"><PermissionGuard page="Sub Category"><SubCategoryManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/sub-categories" element={<Navigate to="/subcategories" replace />} />
                        <Route path="/brands" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Brands"><BrandsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/variants" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Variants"><VariantsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/returns" element={<PageTemplateWrapper template="admin-returns"><PermissionGuard page="Returns"><ReturnsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/inventory" element={<PageTemplateWrapper template="admin-inventory"><PermissionGuard page="Inventory"><InventoryManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/customers" element={<PageTemplateWrapper template="admin-customers"><PermissionGuard page="Customers"><CustomersManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/segments" element={<PageTemplateWrapper template="admin-segments"><PermissionGuard page="Segments"><SegmentsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/banners" element={<PageTemplateWrapper template="admin-banners"><PermissionGuard page="Banners"><BannersManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/reviews" element={<PageTemplateWrapper template="admin-reviews"><PermissionGuard page="Reviews"><ReviewsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/admin-users" element={<PageTemplateWrapper template="admin-users"><PermissionGuard page="Admin Users"><AdminUserManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route
                          path="/roles-permissions"
                          element={<PageTemplateWrapper template="admin-roles"><PermissionGuard page="Roles & Permissions"><RolesPermissionsManagement /></PermissionGuard></PageTemplateWrapper>}
                        />
                        <Route path="/analytics" element={<PageTemplateWrapper template="admin-analytics"><PermissionGuard page="Analytics"><AnalyticsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/settings" element={<PageTemplateWrapper template="admin-settings"><PermissionGuard page="Settings"><SettingsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/customer-queries" element={<PageTemplateWrapper template="admin-settings"><PermissionGuard page="Customer Queries"><CustomerQueriesManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/legal-faqs" element={<PageTemplateWrapper template="admin-settings"><PermissionGuard page="Legal & FAQs"><LegalFaqsManagement /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/integrations" element={<PageTemplateWrapper template="admin-integrations"><PermissionGuard page="Integrations"><IntegrationManagement /></PermissionGuard></PageTemplateWrapper>} />

                        {/* Dedicated Admin Add / Edit Form Pages */}
                        <Route path="/inventory/add" element={<PageTemplateWrapper template="admin-inventory"><PermissionGuard page="Inventory"><InventoryFormPage mode="product" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/inventory/add-product" element={<Navigate to="/inventory/add" replace />} />
                        <Route path="/inventory/new" element={<PageTemplateWrapper template="admin-inventory"><PermissionGuard page="Inventory"><InventoryFormPage mode="product" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/inventory/create" element={<Navigate to="/inventory/add" replace />} />

                        <Route path="/inventory/add-vendor" element={<PageTemplateWrapper template="admin-inventory"><PermissionGuard page="Inventory"><InventoryFormPage mode="vendor" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/inventory/vendors/add" element={<Navigate to="/inventory/add-vendor" replace />} />

                        <Route path="/inventory/create-po" element={<PageTemplateWrapper template="admin-inventory"><PermissionGuard page="Inventory"><InventoryFormPage mode="po" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/inventory/purchase-orders/create" element={<Navigate to="/inventory/create-po" replace />} />

                        <Route path="/products/add" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Products"><ProductFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/products/new" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Products"><ProductFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/products/edit/:id" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Products"><ProductFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/categories/add" element={<PageTemplateWrapper template="admin-categories"><PermissionGuard page="Categories"><CategoryFormPage mode="category" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/categories/add-subcategory" element={<PageTemplateWrapper template="admin-categories"><PermissionGuard page="Categories"><CategoryFormPage mode="subcategory" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/categorys/add" element={<Navigate to="/categories/add" replace />} />
                        <Route path="/categorys/add-subcategory" element={<Navigate to="/categories/add-subcategory" replace />} />

                        <Route path="/brands/add" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Brands"><BrandFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/brands/edit/:id" element={<PageTemplateWrapper template="admin-products"><PermissionGuard page="Brands"><BrandFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/banners/add" element={<PageTemplateWrapper template="admin-banners"><PermissionGuard page="Banners"><BannerFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/banners/create" element={<Navigate to="/banners/add" replace />} />
                        <Route path="/banners/edit/:id" element={<PageTemplateWrapper template="admin-banners"><PermissionGuard page="Banners"><BannerFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/coupons/add" element={<PageTemplateWrapper template="admin-coupons"><PermissionGuard page="Coupons"><CouponFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/coupons/create" element={<Navigate to="/coupons/add" replace />} />
                        <Route path="/coupons/edit/:id" element={<PageTemplateWrapper template="admin-coupons"><PermissionGuard page="Coupons"><CouponFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/orders/create" element={<PageTemplateWrapper template="admin-orders"><PermissionGuard page="Orders"><OrderFormPage /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/orders/add" element={<Navigate to="/orders/create" replace />} />
                        <Route path="/orders/edit/:id" element={<PageTemplateWrapper template="admin-orders"><PermissionGuard page="Orders"><OrderUpdatePage /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/orders/update/:id" element={<Navigate to="/orders/edit/:id" replace />} />
                        <Route path="/orders/edit" element={<PageTemplateWrapper template="admin-orders"><PermissionGuard page="Orders"><OrderUpdatePage /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/returns/create" element={<PageTemplateWrapper template="admin-returns"><PermissionGuard page="Returns"><ReturnFormPage /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/returns/add" element={<Navigate to="/returns/create" replace />} />

                        <Route path="/customers/add" element={<PageTemplateWrapper template="admin-customers"><PermissionGuard page="Customers"><CustomerFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/customers/edit/:id" element={<PageTemplateWrapper template="admin-customers"><PermissionGuard page="Customers"><CustomerFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/admin-users/add" element={<PageTemplateWrapper template="admin-users"><PermissionGuard page="Admin Users"><AdminUserFormPage mode="add" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/admin-users/edit/:id" element={<PageTemplateWrapper template="admin-users"><PermissionGuard page="Admin Users"><AdminUserFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />

                        <Route path="/roles-permissions/create" element={<PageTemplateWrapper template="admin-roles"><PermissionGuard page="Roles & Permissions"><RoleFormPage mode="create" /></PermissionGuard></PageTemplateWrapper>} />
                        <Route path="/roles-permissions/add" element={<Navigate to="/roles-permissions/create" replace />} />
                        <Route path="/roles-permissions/edit/:id" element={<PageTemplateWrapper template="admin-roles"><PermissionGuard page="Roles & Permissions"><RoleFormPage mode="edit" /></PermissionGuard></PageTemplateWrapper>} />
                      </Route>

                      {/* Dedicated Admin 404 Routes */}
                      <Route path="/admin/404" element={<PageTemplateWrapper template="admin-dashboard"><AdminNotFound404 /></PageTemplateWrapper>} />
                      <Route path="/admin-404" element={<PageTemplateWrapper template="admin-dashboard"><AdminNotFound404 /></PageTemplateWrapper>} />
                      <Route path="/admin/*" element={<PageTemplateWrapper template="admin-dashboard"><AdminNotFound404 /></PageTemplateWrapper>} />

                      {/* Unknown Routes inside Layout */}
                      <Route path="*" element={<PageTemplateWrapper template="default"><NotFoundDispatcher /></PageTemplateWrapper>} />
                    </Route>

                    {/* Default Route */}
                    <Route path="/" element={<RootDispatcher />} />
                  </Routes>
                </Suspense>
              </HelpProvider>
            </HeaderFooterProvider>
          </StoreHealthProvider>
        </MaintenanceProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
