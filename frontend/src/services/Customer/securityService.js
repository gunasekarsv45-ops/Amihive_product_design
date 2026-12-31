import api from "../auth/api";

const STORAGE_KEY_TWO_STEP = "amihive_security_two_step";

/**
 * 3.9 Login and Security API Service
 * Standard Axios HTTP methods returning Promises.
 * 
 * Endpoints:
 * 1. PUT  /api/profile/password       -> Change customer password (Body: { currentPassword, newPassword })
 * 2. POST /api/users/logout           -> Invalidate token / sign out
 * 3. POST /api/users/forgot-password  -> Request password reset email (Body: { email })
 * 4. POST /api/users/reset-password   -> Reset password using token (Body: { token, newPassword })
 */
export const securityService = {
  /**
   * Endpoint 1: PUT /api/profile/password
   * Change user password.
   * Body: { currentPassword, newPassword } (Notice: Do NOT send confirm field per spec note)
   * Constraint: Min 6 characters (UI enforces 8), must differ from currentPassword.
   */
  changePassword: ({ currentPassword, newPassword }, config = {}) => {
    return api.put(
      "/profile/password",
      {
        currentPassword,
        newPassword,
      },
      config
    );
  },

  /**
   * Endpoint 2: POST /api/users/logout
   * Logout customer session. Also removes local/session storage credentials.
   */
  logout: (config = {}) => {
    return api
      .post("/users/logout", {}, config)
      .catch((err) => {
        // Fallback since JWT is stateless
        console.warn("Server logout notification returned:", err);
      })
      .finally(() => {
        sessionStorage.removeItem("amihive_auth");
        sessionStorage.removeItem("token");
        localStorage.removeItem("amihive_auth");
        localStorage.removeItem("token");
      });
  },

  /**
   * Endpoint 3: POST /api/users/forgot-password
   * Public endpoint to request password reset token via email.
   * Body: { email }
   */
  forgotPassword: (email, config = {}) => {
    return api.post(
      "/users/forgot-password",
      { email: (email || "").trim() },
      config
    );
  },

  /**
   * Endpoint 4: POST /api/users/reset-password
   * Public endpoint to set a new password using reset token.
   * Body: { token, newPassword }
   */
  resetPassword: ({ token, newPassword }, config = {}) => {
    return api.post(
      "/users/reset-password",
      { token, newPassword },
      config
    );
  },

  /**
   * Client-side Two-Step Verification Preference Helper (returns Promise)
   * The backend does not yet provide 2FA endpoints; this preserves the user's toggle cleanly.
   */
  getTwoStepStatus: () => {
    return new Promise((resolve) => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_TWO_STEP);
        resolve(stored === "true");
      } catch {
        resolve(false);
      }
    });
  },

  /**
   * Save Two-Step Verification Preference (returns Promise)
   */
  setTwoStepStatus: (enabled) => {
    return new Promise((resolve) => {
      try {
        localStorage.setItem(STORAGE_KEY_TWO_STEP, enabled ? "true" : "false");
        resolve(Boolean(enabled));
      } catch {
        resolve(Boolean(enabled));
      }
    });
  },

  /**
   * Active Browser Session Info Helper (returns Promise)
   * Returns current active browser session without dummy devices.
   */
  getCurrentSession: () => {
    return new Promise((resolve) => {
      const userAgent = navigator?.userAgent || "";
      let browser = "Web Browser";
      if (userAgent.includes("Chrome")) browser = "Chrome";
      else if (userAgent.includes("Safari")) browser = "Safari";
      else if (userAgent.includes("Firefox")) browser = "Firefox";
      else if (userAgent.includes("Edg")) browser = "Edge";

      let os = "Desktop";
      if (userAgent.includes("Windows")) os = "Windows";
      else if (userAgent.includes("Mac")) os = "macOS";
      else if (userAgent.includes("Android")) os = "Android";
      else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";

      resolve([
        {
          id: "current_session",
          device: `${browser} on ${os}`,
          note: "This device · Active now",
          current: true,
        },
      ]);
    });
  },
};

export default securityService;
