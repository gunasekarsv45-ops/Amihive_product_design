import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import authService from "../services/auth/authService";
import {
  buildSession,
  isPanelRole,
  normalizeRole,
  pageRank,
} from "../utils/roles";

const AuthContext = createContext(null);

/**
 * Browser storage keeps ONLY { token, role } under "amihive_auth".
 * Email, name, permissions and every other detail are loaded from
 * GET /api/users/me and GET /api/users/me/access and kept in memory only.
 *
 * Where it is stored:
 *   - Customer (USER)   -> localStorage   (stays logged in for the 7-day token life)
 *   - ADMIN / STAFF     -> sessionStorage (cleared when the tab closes)
 *
 * Expiry comes from the "exp" claim inside the JWT itself, so no extra
 * field is stored. When the token expires, or the user clicks logout,
 * the stored session is removed.
 *
 * The stored role is just a hint for the first render. The server value
 * always replaces it once /me responds, and the backend enforces access.
 */
const STORAGE_KEY = "amihive_auth";

/** In-memory session fields (never written to storage). */
const MEMORY_KEYS = [
  "id",
  "name",
  "email",
  "role",
  "roleName",
  "fullAccess",
  "permissions",
  "access",
  "token",
];

function toMemorySession(session) {
  if (!session || typeof session !== "object") return null;

  const clean = {};
  MEMORY_KEYS.forEach((key) => {
    if (session[key] !== undefined) clean[key] = session[key];
  });

  if (clean.access && typeof clean.access === "object") {
    clean.access = {
      role: clean.access.role,
      roleName: clean.access.roleName,
      fullAccess: clean.access.fullAccess,
      permissions: clean.access.permissions,
    };
  }

  return clean;
}

/** Reads the "exp" claim of a JWT as milliseconds. Returns null if unreadable. */
function getTokenExpiryMs(token) {
  try {
    const payload = String(token).split(".")[1];
    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));

    return typeof json.exp === "number" ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** An unreadable token is treated as expired so the user signs in again. */
function isTokenExpired(token) {
  const expiryMs = getTokenExpiryMs(token);
  if (!expiryMs) return true;
  return Date.now() >= expiryMs;
}

function readFromStore(store) {
  try {
    const stored = JSON.parse(store.getItem(STORAGE_KEY) || "null");
    const token = stored?.token || store.getItem("token") || null;
    if (!token) return null;
    return { token, role: normalizeRole(stored?.role) || null };
  } catch {
    return null;
  }
}

/** Reads { token, role } from storage. Removes the session if it has expired. */
function readStored() {
  const found = readFromStore(sessionStorage) || readFromStore(localStorage);
  if (!found) return null;

  if (isTokenExpired(found.token)) {
    clearStoredAuth();
    return null;
  }

  return found;
}

function readToken() {
  return readStored()?.token || null;
}

function persistSession(session) {
  const keepAcrossSessions = session.role === "USER";
  const target = keepAcrossSessions ? localStorage : sessionStorage;
  const other = keepAcrossSessions ? sessionStorage : localStorage;

  target.setItem(
    STORAGE_KEY,
    JSON.stringify({ token: session.token, role: session.role })
  );
  target.removeItem("token");

  other.removeItem(STORAGE_KEY);
  other.removeItem("token");
}

function clearStoredAuth() {
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem("token");
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("token");
}

function isAuthRejection(err) {
  return err?.status === 401 || err?.status === 403 || err?.message === "Invalid session";
}

/** GET /me + GET /me/access -> full in-memory session */
function loadSession(token) {
  return authService.getCurrentUser(token).then((userData) => {
    if (!userData || !normalizeRole(userData.role)) {
      const err = new Error("Invalid session");
      err.status = 401;
      throw err;
    }

    return authService
      .getAccess(token)
      .catch(() => null)
      .then((access) => toMemorySession(buildSession({}, userData, token, access)));
  });
}

export function AuthProvider({ children }) {
  // First render: only { token, role } is known. Name, email and permissions
  // arrive from the API a moment later.
  const [currentUser, setCurrentUser] = useState(() => readStored());

  // STAFF needs its page permissions before any page can render, so we wait
  // for the API. USER / ADMIN can render straight away using the stored role.
  const [sessionReady, setSessionReady] = useState(() => {
    const stored = readStored();
    return !stored || stored.role !== "STAFF";
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const broadcastAuthEvents = useCallback(() => {
    window.dispatchEvent(new Event("amihive:auth-changed"));
    window.dispatchEvent(new Event("amihive:wishlist-changed"));
    window.dispatchEvent(new Event("amihive:cart-changed"));
  }, []);

  // If storage is cleared anywhere else (header logout, a 401 handler,
  // another tab), drop the in-memory session too.
  useEffect(() => {
    const syncLogout = () => {
      if (!readToken()) {
        setCurrentUser((prev) => (prev ? null : prev));
      }
    };

    window.addEventListener("amihive:auth-changed", syncLogout);
    window.addEventListener("storage", syncLogout);

    return () => {
      window.removeEventListener("amihive:auth-changed", syncLogout);
      window.removeEventListener("storage", syncLogout);
    };
  }, []);

  // Auto sign-out the moment the token expires (even if the tab stays open).
  useEffect(() => {
    const token = currentUser?.token;
    if (!token) return undefined;

    const expiryMs = getTokenExpiryMs(token);
    if (!expiryMs) return undefined;

    const delay = Math.max(expiryMs - Date.now(), 0);

    const timerId = setTimeout(() => {
      clearStoredAuth();
      setCurrentUser(null);
      broadcastAuthEvents();
    }, delay);

    return () => clearTimeout(timerId);
  }, [currentUser?.token, broadcastAuthEvents]);

  /**
   * POST /api/users/login, then GET /api/users/me (+ /me/access).
   * Storage gets only { token, role }.
   */
  const login = useCallback(
    ({ email, password }) => {
      setLoading(true);
      setError("");

      const cleanEmail = (email || "").trim();
      const cleanPassword = (password || "").trim();

      clearStoredAuth();

      return new Promise((resolve, reject) => {
        authService
          .login({ email: cleanEmail, password: cleanPassword })
          .then((loginData) => {
            if (!loginData || !loginData.token) {
              const err = new Error("The server did not return a valid sign-in token.");
              err.status = 500;
              throw err;
            }

            const token = loginData.token;

            return authService.getCurrentUser(token).then((userData) => {
              if (!userData) {
                const err = new Error("Unable to retrieve user profile. Please try again.");
                err.status = 500;
                throw err;
              }

              if (!normalizeRole(userData.role)) {
                const err = new Error(
                  "Your account does not have a supported role. Please contact support."
                );
                err.status = 403;
                throw err;
              }

              const base = buildSession(loginData, userData, token);

              // Fallback: if the login response had no permissions, load them
              const needsAccess =
                base.role === "STAFF" && base.permissions.length === 0;
              const accessPromise = needsAccess
                ? authService.getAccess(token).catch(() => null)
                : Promise.resolve(null);

              return accessPromise.then((access) => {
                const authSession = toMemorySession(
                  access ? buildSession(loginData, userData, token, access) : base
                );

                persistSession(authSession); // { token, role } only
                setCurrentUser(authSession);
                setSessionReady(true);
                setError("");

                broadcastAuthEvents();
                resolve(authSession);
              });
            });
          })
          .catch((err) => {
            console.error("[AuthContext] Login error:", err?.status, err?.message);
            const status = err?.status;
            let displayMessage = err?.message || "Invalid credentials";

            if (status === 400) {
              displayMessage = err?.message || "Email and password are required";
            } else if (status === 401) {
              displayMessage = "Invalid credentials";
            } else if (status === 403) {
              displayMessage =
                err?.message || "Account access is restricted. Please contact support.";
            }

            setError(displayMessage);
            reject(new Error(displayMessage));
          })
          .finally(() => {
            setLoading(false);
          });
      });
    },
    [broadcastAuthEvents]
  );

  const logout = useCallback(() => {
    setLoading(true);

    return authService
      .logout()
      .then(() => {})
      .catch((err) => {
        console.warn("[AuthContext] Server logout warning:", err);
      })
      .finally(() => {
        clearStoredAuth();
        setCurrentUser(null);
        setSessionReady(true);
        setError("");
        broadcastAuthEvents();
        setLoading(false);
      });
  }, [broadcastAuthEvents]);

  const signup = useCallback(({ name, mobile, email, password }) => {
    setLoading(true);
    setError("");

    return new Promise((resolve, reject) => {
      authService
        .signup({ name, mobile, email, password })
        .then((userData) => {
          setError("");
          resolve(userData);
        })
        .catch((err) => {
          console.error("[AuthContext] Signup error:", err?.status, err?.message);
          const status = err?.status;
          let displayMessage = err?.message || "Unable to create account. Please try again.";

          if (status === 409) {
            displayMessage = "Email already registered";
          } else if (status === 400) {
            displayMessage = err?.message || "Please check your details and try again.";
          }

          setError(displayMessage);
          reject(new Error(displayMessage));
        })
        .finally(() => {
          setLoading(false);
        });
    });
  }, []);

  const forgotPassword = useCallback((email) => {
    setLoading(true);
    setError("");

    const cleanEmail = (email || "").trim();

    return new Promise((resolve, reject) => {
      authService
        .forgotPassword(cleanEmail)
        .then(() => {
          resolve("If an account with this email exists, a password reset link has been sent.");
        })
        .catch((err) => {
          console.error("[AuthContext] Forgot password error:", err?.status, err?.message);
          const msg = err?.message || "Email is required";
          setError(msg);
          reject(new Error(msg));
        })
        .finally(() => {
          setLoading(false);
        });
    });
  }, []);

  const resetPassword = useCallback(
    ({ token, newPassword }) => {
      setLoading(true);
      setError("");

      return new Promise((resolve, reject) => {
        authService
          .resetPassword({ token, newPassword })
          .then(() => {
            clearStoredAuth();
            setCurrentUser(null);
            broadcastAuthEvents();

            resolve("Password has been reset successfully. You can now log in with your new password.");
          })
          .catch((err) => {
            console.error("[AuthContext] Reset password error:", err?.status, err?.message);
            const msg = err?.message || "Invalid or expired reset link";
            setError(msg);
            reject(new Error(msg));
          })
          .finally(() => {
            setLoading(false);
          });
      });
    },
    [broadcastAuthEvents]
  );

  /**
   * Re-load the user + permissions from the server using the stored token.
   * Runs on first load, on tab focus, and can be called manually
   * (e.g. after the profile name is changed).
   * Also rewrites old bloated storage down to { token, role }.
   */
  const refreshAccess = useCallback(() => {
    const token = readToken(); // returns null (and clears storage) if expired

    if (!token) {
      setCurrentUser(null);
      return Promise.resolve(null);
    }

    return loadSession(token)
      .then((next) => {
        persistSession(next);
        setCurrentUser((prev) =>
          JSON.stringify(prev) === JSON.stringify(next) ? prev : next
        );
        return next;
      })
      .catch((err) => {
        if (isAuthRejection(err)) {
          // Token rejected (blocked user, revoked token, deactivated role)
          clearStoredAuth();
          setCurrentUser(null);
          broadcastAuthEvents();
        }
        return null;
      });
  }, [broadcastAuthEvents]);

  const checkSession = refreshAccess;

  useEffect(() => {
    let active = true;

    refreshAccess().finally(() => {
      if (active) setSessionReady(true);
    });

    const onFocus = () => refreshAccess();
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshAccess]);

  const role = currentUser?.role || null;
  const permissions = currentUser?.permissions || [];

  // 0 = no access, 1 = read, 2 = write, 3 = full
  const getPageAccess = (page) => pageRank(role, permissions, page);

  const value = {
    currentUser,
    sessionReady,
    isAuthenticated: Boolean(currentUser?.token),
    role,
    permissions,
    isPanelUser: isPanelRole(role),
    getPageAccess,
    canView: (page) => getPageAccess(page) >= 1,
    canEdit: (page) => getPageAccess(page) >= 2,
    canDelete: (page) => getPageAccess(page) >= 3,
    refreshAccess,
    loading,
    error,
    setError,
    login,
    signup,
    forgotPassword,
    resetPassword,
    logout,
    checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;