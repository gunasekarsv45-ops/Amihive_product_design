import api from "./api";

/**
 * ============================================================================
 * Amihive Backend - Auth & User Session API Service
 * ============================================================================
 * Endpoints:
 * 1. POST /api/users/login      -> Sign in with { email, password }
 * 2. GET  /api/users/me         -> Active user profile
 * 3. GET  /api/users/me/access  -> Role name + page permissions
 * 4. POST /api/users/logout     -> Server logout log
 * ============================================================================
 */

export const authService = {
  login: ({ email, password }, config = {}) => {
    return api.post(
      "/users/login",
      {
        email: (email || "").trim(),
        password: (password || "").trim(),
      },
      config
    );
  },

  getCurrentUser: (token, config = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return api.get("/users/me", {
      ...config,
      headers: {
        ...headers,
        ...(config.headers || {}),
      },
    });
  },

  /**
   * GET /api/users/me/access
   * Returns: { role, roleId, roleName, fullAccess, permissions: [{ module, accessLevel }] }
   */
  getAccess: (token, config = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return api.get("/users/me/access", {
      ...config,
      headers: {
        ...headers,
        ...(config.headers || {}),
      },
    });
  },

  logout: (config = {}) => {
    return api.post("/users/logout", {}, config);
  },

  signup: ({ name, mobile, email, password }, config = {}) => {
    return api.post(
      "/users",
      {
        name: (name || "").trim(),
        mobile: (mobile || "").trim(),
        email: (email || "").trim(),
        password: password || "",
      },
      config
    );
  },

  forgotPassword: (email, config = {}) => {
    return api.post(
      "/users/forgot-password",
      { email: (email || "").trim() },
      config
    );
  },

  resetPassword: ({ token, newPassword }, config = {}) => {
    return api.post(
      "/users/reset-password",
      {
        token: (token || "").trim(),
        newPassword: newPassword || "",
      },
      config
    );
  },
};

export default authService;