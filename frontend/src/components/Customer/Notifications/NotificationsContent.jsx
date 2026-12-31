import React, { useState, useEffect, useCallback } from 'react';
import {
  PanelHead,
  Ico,
  ACCOUNT_NOTIF_CHANNELS,
  ACCOUNT_NOTIF_ROWS,
} from '../Profile/AccountShared';
import NotificationsTable from './NotificationsTable';
import notificationService from '../../../services/Customer/notificationService';

export const DEFAULT_NOTIF_PREFS = {
  orders: { Email: false, SMS: false, WhatsApp: false },
  offers: { Email: false, SMS: false, WhatsApp: false },
  drops: { Email: false, SMS: false, WhatsApp: false },
  price: { Email: false, SMS: false, WhatsApp: false },
};

export default function NotificationsContent({
  channels = ACCOUNT_NOTIF_CHANNELS,
  rows = ACCOUNT_NOTIF_ROWS,
  toast,
}) {
  const [activeTab, setActiveTab] = useState('inbox'); // 'inbox' | 'preferences'
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [prefs, setPrefs] = useState(DEFAULT_NOTIF_PREFS);

  // Load preferences from storage using .then(), .catch()
  useEffect(() => {
    notificationService
      .getPreferences()
      .then((saved) => {
        if (saved && typeof saved === 'object') {
          setPrefs(saved);
        }
      })
      .catch((err) => {
        console.warn('Could not load notification preferences:', err);
      });
  }, []);

  // Fetch live notifications and unread badge count from backend using .then(), .catch(), .finally()
  const loadNotifications = useCallback(() => {
    setIsLoading(true);
    Promise.all([
      notificationService.getAllNotifications().catch(() => []),
      notificationService.getUnreadCount().catch(() => 0),
    ])
      .then(([items, count]) => {
        if (Array.isArray(items)) {
          setNotifications(items);
        }
        if (typeof count === 'number') {
          setUnreadCount(count);
        } else if (Array.isArray(items)) {
          setUnreadCount(items.filter((n) => !n.read).length);
        }
      })
      .catch((err) => {
        console.warn('Could not load notifications:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Mark single notification as read using .then(), .catch(), .finally()
  const handleMarkAsRead = (id) => {
    setIsActionLoading(true);
    notificationService
      .markAsRead(id)
      .then(() => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
        window.dispatchEvent(new Event('amihive:notifications-changed'));
        if (toast) toast('Marked as read.');
      })
      .catch((err) => {
        console.warn('Could not mark notification as read:', err);
        if (toast) toast('Could not update notification.');
      })
      .finally(() => {
        setIsActionLoading(false);
      });
  };

  // Mark all notifications as read using .then(), .catch(), .finally()
  const handleMarkAllAsRead = () => {
    if (notifications.length === 0) return;
    setIsActionLoading(true);
    notificationService
      .markAllAsRead()
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        window.dispatchEvent(new Event('amihive:notifications-changed'));
        if (toast) toast('All notifications marked as read.');
      })
      .catch((err) => {
        console.warn('Could not mark all as read:', err);
        if (toast) toast('Could not mark all as read.');
      })
      .finally(() => {
        setIsActionLoading(false);
      });
  };

  // Delete notification using .then(), .catch(), .finally()
  const handleDeleteNotification = (id) => {
    setIsActionLoading(true);
    notificationService
      .deleteNotification(id)
      .then(() => {
        setNotifications((prev) => {
          const target = prev.find((n) => n.id === id);
          if (target && !target.read) {
            setUnreadCount((c) => Math.max(0, c - 1));
          }
          return prev.filter((n) => n.id !== id);
        });
        window.dispatchEvent(new Event('amihive:notifications-changed'));
        if (toast) toast('Notification deleted.');
      })
      .catch((err) => {
        console.warn('Could not delete notification:', err);
        if (toast) toast('Could not delete notification.');
      })
      .finally(() => {
        setIsActionLoading(false);
      });
  };

  // Flip preference toggle
  const flipPref = (row, ch) => {
    setPrefs((p) => ({
      ...p,
      [row]: { ...p[row], [ch]: !p[row]?.[ch] },
    }));
  };

  // Save preferences using .then(), .catch(), .finally()
  const handleSavePrefs = () => {
    notificationService
      .savePreferences(prefs)
      .then(() => {
        if (toast) toast('Notification preferences saved.');
      })
      .catch(() => {
        if (toast) toast('Could not save preferences.');
      });
  };

  return (
    <>
      <PanelHead
        title="Notifications"
        text="Manage your inbox alerts and communication channels."
      />

      {isLoading && (
        <div className="flex flex-col gap-3 animate-pulse pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-xl bg-white border border-gray-200 flex items-center gap-4 shadow-xs">
              <div className="w-10 h-10 rounded-full bg-gray-100 shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="h-4 w-48 rounded bg-gray-200" />
                <div className="h-3 w-3/4 rounded bg-gray-100" />
              </div>
              <div className="h-3 w-16 rounded bg-gray-100 shrink-0" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && (
        <>
          {/* Sub-tab Switcher: Inbox vs Preferences */}
          <div className="flex items-center gap-2 mb-6 border-b border-[#E8E6DF] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('inbox')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-label-caps text-xs tracking-wider transition-colors ${
            activeTab === 'inbox'
              ? 'bg-[#123B3A] text-white'
              : 'bg-[#EAE8E1] text-[#4F5453] hover:text-[#171B1B]'
          }`}
        >
          <Ico name="bell" size={14} />
          <span>Inbox Updates</span>
          {unreadCount > 0 && (
            <span className="bg-[#B8860B] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('preferences')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-label-caps text-xs tracking-wider transition-colors ${
            activeTab === 'preferences'
              ? 'bg-[#123B3A] text-white'
              : 'bg-[#EAE8E1] text-[#4F5453] hover:text-[#171B1B]'
          }`}
        >
          <Ico name="mail" size={14} />
          <span>Channel Preferences</span>
        </button>
      </div>

      {activeTab === 'inbox' ? (
        <section className="ac-card">
          <header className="ac-card__head flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <h3 className="font-headline-md">Your Updates</h3>
              {unreadCount > 0 ? (
                <span className="text-xs text-[#B8860B] font-medium bg-[#B8860B]/10 px-2.5 py-0.5 rounded-full">
                  ({unreadCount} unread)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DDE9E4] text-[#123B3A]">
                  <Ico name="check" size={13} />
                  <span>All caught up</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="sx-linkbtn font-label-caps text-xs"
                  disabled={isActionLoading}
                  onClick={handleMarkAllAsRead}
                >
                  Mark all as read
                </button>
              )}
              <button
                type="button"
                className="sx-linkbtn font-label-caps text-xs"
                onClick={loadNotifications}
                disabled={isLoading}
              >
                Refresh
              </button>
            </div>
          </header>

          {isLoading ? (
            <div className="flex flex-col gap-3 animate-pulse py-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 rounded-xl bg-white border border-gray-200 flex items-center gap-4 shadow-xs">
                  <div className="w-10 h-10 rounded-full bg-gray-100 shrink-0" />
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="h-4 w-48 rounded bg-gray-200" />
                    <div className="h-3 w-3/4 rounded bg-gray-100" />
                  </div>
                  <div className="h-3 w-16 rounded bg-gray-100 shrink-0" />
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#DDE9E4] flex items-center justify-center text-[#123B3A]">
                <Ico name="check" size={26} />
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DDE9E4] text-[#123B3A]">
                  <Ico name="check" size={12} />
                  <span>All caught up</span>
                </span>
                <p className="font-body-md text-sm text-[#171B1B] font-medium mt-1">No notifications in your inbox yet.</p>
                <p className="text-xs text-on-surface-variant opacity-75 max-w-sm">
                  We'll notify you here about order status updates and timepiece announcements.
                </p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#EFECE6]">
              {notifications.map((n) => {
                const dateLabel = n.createdAt
                  ? new Date(n.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '';

                return (
                  <article
                    key={n.id}
                    className={`py-4 px-2 sm:px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors ${
                      !n.read ? 'bg-[#FAF8F5]' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span
                        className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          !n.read ? 'bg-[#123B3A]' : 'bg-transparent'
                        }`}
                        title={!n.read ? 'Unread notification' : 'Read'}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="font-title-editorial text-sm sm:text-base text-[#171B1B]">
                            {n.title}
                          </strong>
                          {n.type && (
                            <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 rounded bg-[#EAE8E1] text-[#4F5453] font-semibold">
                              {n.type}
                            </span>
                          )}
                        </div>
                        {n.message && (
                          <p className="font-body-md text-sm text-[#4F5453] mt-0.5">
                            {n.message}
                          </p>
                        )}
                        {dateLabel && (
                          <span className="text-xs text-[#8E9290] mt-1 block">
                            {dateLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                      {!n.read && (
                        <button
                          type="button"
                          className="sx-btn sx-btn--line sx-btn--sm text-xs py-1 px-3"
                          disabled={isActionLoading}
                          onClick={() => handleMarkAsRead(n.id)}
                        >
                          Mark as read
                        </button>
                      )}
                      {n.link && (
                        <a
                          href={n.link}
                          className="sx-btn sx-btn--signal sx-btn--sm text-xs py-1 px-3"
                        >
                          View
                        </a>
                      )}
                      <button
                        type="button"
                        className="p-1.5 text-[#8E9290] hover:text-[#B82B2B] transition-colors rounded"
                        title="Delete notification"
                        disabled={isActionLoading}
                        onClick={() => handleDeleteNotification(n.id)}
                      >
                        <Ico name="trash" size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <NotificationsTable
          channels={channels}
          rows={rows}
          prefs={prefs}
          onFlip={flipPref}
          onSave={handleSavePrefs}
        />
      )}
      </>
      )}
    </>
  );
}
