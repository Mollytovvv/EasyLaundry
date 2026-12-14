
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Check, CheckCheck, Package, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

import { useAuth } from "../../contexts/AuthContext";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type NotificationRecord,
} from "../../services/notification.service";
import "../../styles/user/NotificationDropdown.css";

interface NotificationDropdownProps {
  role: "admin" | "customer";
}

interface NewNotificationEvent {
  notificationId: number;
}

function formatNotificationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SOCKET_URL = API_BASE_URL
  .replace(/\/api\/?$/, "")
  .replace(/\/+$/, "");

function NotificationDropdown({ role }: NotificationDropdownProps) {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  const { accessToken, isAuthenticated, isLoading: isAuthLoading } =
    useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshNotifications = useCallback(async () => {
    try {
      const [notificationList, count] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationList);
      setUnreadCount(count);
      setError("");
    } catch {
      setError("Unable to load notifications.");
    }
  }, []);

  // Connect to the authenticated Socket.IO notification server.
  useEffect(() => {
    if (isAuthLoading || !isAuthenticated || !accessToken) {
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: {
        token: accessToken,
      },
      autoConnect: false,
    });

    socket.on("connect", () => {
      console.log("[Socket.IO] Notification connection established.");

      // Refresh notifications after connecting or reconnecting.
      void refreshNotifications();
    });

    socket.on("notification:new", (_event: NewNotificationEvent) => {
      // Retrieve the complete persisted notification through the API.
      void refreshNotifications();

      // Notify customer pages that order information may have changed.
      if (role === "customer") {
        window.dispatchEvent(new Event("easylaundry:order-updated"));
      }
    });

    socket.on("connect_error", (socketError) => {
      console.error(
        "[Socket.IO] Notification connection failed:",
        socketError.message
      );
    });

    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [
    accessToken,
    isAuthenticated,
    isAuthLoading,
    refreshNotifications,
    role,
  ]);

  // Load notifications when the authenticated dropdown is opened.
  useEffect(() => {
    if (!isOpen || !isAuthenticated || isAuthLoading) return;

    setIsLoading(true);

    void refreshNotifications().finally(() => {
      setIsLoading(false);
    });
  }, [
    isOpen,
    isAuthenticated,
    isAuthLoading,
    refreshNotifications,
  ]);

  // Close the dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((current) =>
        current.map((notification) =>
          notification.NotificationId === notificationId
            ? { ...notification, IsRead: true }
            : notification
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch {
      setError("Unable to update notification.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          IsRead: true,
        }))
      );

      setUnreadCount(0);
      setError("");
    } catch {
      setError("Unable to mark notifications as read.");
    }
  };

  const handleNotificationClick = async (
    notification: NotificationRecord
  ) => {
    if (!notification.IsRead) {
      await handleMarkAsRead(notification.NotificationId);
    }

    setIsOpen(false);

    if (notification.OrderId) {
      if (role === "customer") {
        navigate(`/customer/orders/${notification.OrderId}`);
      } else {
        navigate("/admin/orders");
      }
    }
  };

  return (
    <div className="notification-dropdown" ref={containerRef}>
      <button
        type="button"
        className="notification-dropdown__trigger"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen((current) => !current)}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="notification-dropdown__badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="notification-dropdown__panel"
          role="dialog"
          aria-label="Notifications"
        >
          <div className="notification-dropdown__header">
            <div>
              <h2>Notifications</h2>
              <p>
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                  : "You're all caught up"}
              </p>
            </div>

            <div className="notification-dropdown__header-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="notification-dropdown__mark-all"
                  onClick={handleMarkAllAsRead}
                  title="Mark all as read"
                >
                  <CheckCheck size={15} />
                  <span>Mark all read</span>
                </button>
              )}

              <button
                type="button"
                className="notification-dropdown__close"
                aria-label="Close notifications"
                onClick={() => setIsOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {error && (
            <p className="notification-dropdown__error">{error}</p>
          )}

          <div className="notification-dropdown__list">
            {isLoading && notifications.length === 0 ? (
              <div className="notification-dropdown__empty">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-dropdown__empty">
                <span className="notification-dropdown__empty-icon">
                  <Bell size={21} />
                </span>
                <strong>No notifications yet</strong>
                <p>We'll let you know when something happens.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <article
                  key={notification.NotificationId}
                  className={`notification-dropdown__item ${
                    notification.IsRead ? "" : "is-unread"
                  }`}
                >
                  <button
                    type="button"
                    className="notification-dropdown__content"
                    onClick={() => void handleNotificationClick(notification)}
                  >
                    <span className="notification-dropdown__icon">
                      <Package size={17} />
                    </span>

                    <span className="notification-dropdown__text">
                      <strong>{notification.Title}</strong>
                      <span>{notification.Message}</span>
                      <small>
                        {formatNotificationDate(notification.CreatedAt)}
                      </small>
                    </span>

                    {!notification.IsRead && (
                      <span className="notification-dropdown__unread-dot" />
                    )}
                  </button>

                  {!notification.IsRead && (
                    <button
                      type="button"
                      className="notification-dropdown__read-button"
                      aria-label="Mark notification as read"
                      title="Mark as read"
                      onClick={() =>
                        void handleMarkAsRead(notification.NotificationId)
                      }
                    >
                      <Check size={15} />
                    </button>
                  )}
                </article>
              ))
            )}
          </div>

          <div className="notification-dropdown__footer">
            <span>Showing your latest notifications</span>
          </div>
        </section>
      )}
    </div>
  );
}

export default NotificationDropdown;
