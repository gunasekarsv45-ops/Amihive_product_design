/**
 * Live Database Bridge for Customers and Orders
 * Replaces legacy mock data with real-time API integrations.
 * Provides live querying, search, and synchronized updates across Orders,
 * Customers, and Returns management.
 */

import api from "../services/auth/api";

// Live in-memory cache synchronized from live API calls
export const initialCustomers = [];
export const initialOrders = [];

let currentCustomers = [...initialCustomers];
let currentOrders = [...initialOrders];

/**
 * Fetch all customers live from the API or synchronized cache.
 * @param {string} [query] - Optional search query
 * @returns {Promise<Array>} List of customer objects
 */
export async function fetchAllCustomers(query = "") {
  try {
    const res = await api.get("/admin/customers");
    const rawList = Array.isArray(res)
      ? res
      : res?.customers && Array.isArray(res.customers)
      ? res.customers
      : [];

    currentCustomers = rawList.map((c) => ({
      id: c.customerId ? `CST-${c.customerId}` : c.id || `CST-${c.userId || ""}`,
      name: c.name || `${c.firstName || ""} ${c.lastName || ""}`.trim() || "Customer",
      email: c.email || "",
      phone: c.phone || c.mobile || "",
      address: c.address || c.shippingAddress || "",
      segment: c.segment || "New",
      spent: c.totalSpent ? `₹${Number(c.totalSpent).toLocaleString("en-IN")}` : "₹0",
      orders: c.totalOrders || c.orderCount || 0,
      joined: c.createdAt ? new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
      status: c.status || (c.active ? "Active" : "Inactive"),
      avatar: (c.name || "C").slice(0, 2).toUpperCase(),
    }));
  } catch (err) {
    console.warn("[mockDatabase bridge] Live customers fetch fallback to cache:", err);
  }

  const q = (query || "").trim().toLowerCase();
  if (!q) return [...currentCustomers];
  return currentCustomers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone && c.phone.toLowerCase().includes(q)) ||
      String(c.id).toLowerCase().includes(q)
  );
}

/**
 * Fetch all orders live from the API or synchronized cache.
 * @param {string} [query] - Optional search query
 * @returns {Promise<Array>} List of order objects
 */
export async function fetchAllOrders(query = "") {
  try {
    const res = await api.get("/admin/orders");
    const rawList = Array.isArray(res)
      ? res
      : res?.orders && Array.isArray(res.orders)
      ? res.orders
      : [];

    currentOrders = rawList.map((o) => ({
      id: `#AMH${o.id || o.orderId || ""}`,
      orderId: `#AMH${o.id || o.orderId || ""}`,
      date: o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "",
      customer: o.customerName || o.user?.name || o.email || "Customer",
      email: o.customerEmail || o.user?.email || o.email || "",
      phone: o.phone || o.customerPhone || "",
      address: o.shippingAddress || o.address || "",
      product: o.items?.[0]?.productName || o.productName || "Product Item",
      variant: o.items?.[0]?.variant || o.variant || "Standard",
      category: o.category || "General",
      amount: Number(o.totalAmount || o.amount || 0),
      total: `₹${Number(o.totalAmount || o.amount || 0).toLocaleString("en-IN")}`,
      items: `${o.items?.length || 1} item${(o.items?.length || 1) > 1 ? "s" : ""}`,
      payment: o.paymentStatus || "Paid",
      paymentMethod: o.paymentMethod || "Razorpay",
      status: o.status || "Processing",
      shipping: o.shippingMethod || "Standard",
    }));
  } catch (err) {
    console.warn("[mockDatabase bridge] Live orders fetch fallback to cache:", err);
  }

  const q = (query || "").trim().toLowerCase();
  if (!q) return [...currentOrders];
  return currentOrders.filter(
    (o) =>
      String(o.id).toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      (o.product && o.product.toLowerCase().includes(q))
  );
}

/**
 * Fetch a specific order by Order ID live.
 * @param {string} orderId
 * @returns {Promise<Object|null>}
 */
export async function fetchOrderByOrderId(orderId) {
  if (!orderId) return null;
  const cleanId = orderId.trim().replace(/^#AMH|^#/, "");
  try {
    const res = await api.get(`/admin/orders/${cleanId}`);
    if (res) return res;
  } catch {
    // Check in-memory sync cache
  }
  const cleanSearch = orderId.trim().toUpperCase();
  return currentOrders.find((o) => o.id.toUpperCase() === cleanSearch) || null;
}

/**
 * Fetch customer by name live.
 * @param {string} name
 * @returns {Promise<Object|null>}
 */
export async function fetchCustomerByName(name) {
  if (!name) return null;
  const clean = name.trim().toLowerCase();
  if (currentCustomers.length === 0) {
    await fetchAllCustomers();
  }
  return currentCustomers.find((c) => c.name.toLowerCase() === clean) || null;
}

/**
 * Register a new order live via API.
 * @param {Object} newOrder
 * @returns {Promise<Object>}
 */
export async function registerOrder(newOrder) {
  try {
    const res = await api.post("/admin/orders", newOrder);
    currentOrders = [newOrder, ...currentOrders];
    return res;
  } catch (err) {
    currentOrders = [newOrder, ...currentOrders];
    throw err;
  }
}

/**
 * Register a new customer live via API.
 * @param {Object} newCustomer
 * @returns {Promise<Object>}
 */
export async function registerCustomer(newCustomer) {
  try {
    const res = await api.post("/admin/customers", newCustomer);
    currentCustomers = [newCustomer, ...currentCustomers];
    return res;
  } catch (err) {
    currentCustomers = [newCustomer, ...currentCustomers];
    throw err;
  }
}
