import api from "../auth/api";

const STORAGE_KEY_NOTIF_PREFS = "amihive_notification_preferences";

/**
 * 3.8 Notifications API Service
 * Standard Axios HTTP methods returning Promises.
 * 
 * Endpoints:
 * 1. GET    /api/notifications              -> All customer notifications (NotificationResponse[])
 * 2. GET    /api/notifications/unread       -> List of unread notifications
 * 3. GET    /api/notifications/unread/count -> Unread count badge (number)
 * 4. PUT    /api/notifications/{id}/read    -> Mark specific notification as read
 * 5. PUT    /api/notifications/read-all     -> Mark all notifications as read
 * 6. DELETE /api/notifications/{id}         -> Delete notification by ID
 */
export const notificationService = {
  /**
   * Helper: Map backend NotificationResponse entity
   */
  mapNotification: (item) => {
    if (!item) return null;
    return {
      id: item.id,
      title: item.title || item.subject || "Notification",
      message: item.message || item.body || item.content || "",
      read: Boolean(item.read || item.isRead),
      createdAt: item.createdAt || item.date || item.timestamp || new Date().toISOString(),
      type: item.type || "INFO",
      link: item.link || item.url || null,
    };
  },

  /**
   * Endpoint 1: GET /api/notifications
   * Fetch all notifications for the authenticated user.
   */
  getAllNotifications: (config = {}) => {
    return api.get("/notifications", config).then((data) => {
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      return list.map(notificationService.mapNotification).filter(Boolean);
    });
  },

  /**
   * Endpoint 2: GET /api/notifications/unread
   * Fetch list of unread notifications for the authenticated user.
   */
  getUnreadNotifications: (config = {}) => {
    return api.get("/notifications/unread", config).then((data) => {
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      return list.map(notificationService.mapNotification).filter(Boolean);
    });
  },

  /**
   * Endpoint 3: GET /api/notifications/unread/count
   * Fetch unread notification count badge.
   * Returns: number
   */
  getUnreadCount: (config = {}) => {
    return api.get("/notifications/unread/count", config).then((data) => {
      if (typeof data === "number") return data;
      if (typeof data?.count === "number") return data.count;
      return Number(data) || 0;
    });
  },

  /**
   * Endpoint 4: PUT /api/notifications/{id}/read
   * Mark a single notification as read.
   */
  markAsRead: (notificationId, config = {}) => {
    return api.put(`/notifications/${notificationId}/read`, {}, config);
  },

  /**
   * Endpoint 5: PUT /api/notifications/read-all
   * Mark all customer notifications as read.
   */
  markAllAsRead: (config = {}) => {
    return api.put("/notifications/read-all", {}, config);
  },

  /**
   * Endpoint 6: DELETE /api/notifications/{id}
   * Delete a notification item by ID.
   */
  deleteNotification: (notificationId, config = {}) => {
    return api.delete(`/notifications/${notificationId}`, config);
  },

  /**
   * Client-side Preferences Storage Helper (returns Promise)
   * Handles seamless client-side persistence for Email, SMS, WhatsApp channels.
   */
  getPreferences: () => {
    return new Promise((resolve) => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_NOTIF_PREFS) || "null");
        if (stored && typeof stored === "object") {
          resolve(stored);
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    });
  },

  /**
   * Save Preferences Helper (returns Promise)
   */
  savePreferences: (prefs) => {
    return new Promise((resolve) => {
      try {
        localStorage.setItem(STORAGE_KEY_NOTIF_PREFS, JSON.stringify(prefs));
        resolve(prefs);
      } catch {
        resolve(prefs);
      }
    });
  },
};

export default notificationService;
