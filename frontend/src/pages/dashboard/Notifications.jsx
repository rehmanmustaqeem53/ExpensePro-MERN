
import { useCallback, useEffect, useState } from "react";

import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiTrash2,
  FiRefreshCw,
  FiAlertTriangle,
  FiDollarSign,
  FiInfo,
  FiClock,
  FiInbox,
} from "react-icons/fi";

import api from "../../services/api";
import { getSocket } from "../../services/socket";

const notificationStyles = {
  transaction: {
    icon: FiDollarSign,
    color: "text-blue-400",
    background: "bg-blue-500/10",
    label: "Transaction",
  },
  budget_warning: {
    icon: FiAlertTriangle,
    color: "text-yellow-400",
    background: "bg-yellow-500/10",
    label: "Budget Warning",
  },
  budget_exceeded: {
    icon: FiAlertTriangle,
    color: "text-red-400",
    background: "bg-red-500/10",
    label: "Budget Exceeded",
  },
  system: {
    icon: FiInfo,
    color: "text-purple-400",
    background: "bg-purple-500/10",
    label: "System",
  },
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // Fetch notifications and unread count
  const fetchNotifications = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      }

      const [notificationsResponse, countResponse] =
        await Promise.all([
          api.get("/notifications"),
          api.get("/notifications/unread-count"),
        ]);

      setNotifications(
        notificationsResponse.data.notifications || []
      );

      setUnreadCount(
        countResponse.data.unreadCount || 0
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch and real-time Socket.IO listener
  useEffect(() => {
    let isMounted = true;

    const loadNotifications = async () => {
      await fetchNotifications();
    };

    loadNotifications();

    const socket = getSocket();

    if (!socket) {
      return () => {
        isMounted = false;
      };
    }

    // Receive notification updates from backend
    const handleNotificationRefresh = () => {
      if (!isMounted) return;

      console.log("Real-time notification update received");

      fetchNotifications();
    };

    socket.on(
      "notifications:refresh",
      handleNotificationRefresh
    );

    return () => {
      isMounted = false;

      socket.off(
        "notifications:refresh",
        handleNotificationRefresh
      );
    };
  }, [fetchNotifications]);

  // Mark one notification as read
  const handleMarkAsRead = async (id) => {
    try {
      setActionLoading(id);
      setError("");

      await api.patch(`/notifications/${id}/read`);

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === id
            ? {
                ...notification,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : notification
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading("all");
      setError("");

      await api.patch("/notifications/read-all");

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
          readAt:
            notification.readAt || new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark all notifications as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delete one notification
  const handleDelete = async (id) => {
    try {
      setActionLoading(id);
      setError("");

      const notification = notifications.find(
        (item) => item._id === id
      );

      await api.delete(`/notifications/${id}`);

      setNotifications((current) =>
        current.filter((item) => item._id !== id)
      );

      if (notification && !notification.isRead) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete notification."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delete all notifications
  const handleDeleteAll = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete all notifications?"
    );

    if (!confirmed) return;

    try {
      setActionLoading("delete-all");
      setError("");

      await api.delete("/notifications/delete-all");

      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete notifications."
      );
    } finally {
      setActionLoading("");
    }
  };

  const filteredNotifications = notifications.filter(
    (notification) => {
      if (filter === "unread") return !notification.isRead;
      if (filter === "read") return notification.isRead;

      return true;
    }
  );

  const filters = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread" },
    { value: "read", label: "Read" },
  ];

  return (
    <div className="space-y-6 text-gray-100">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <FiBell className="text-2xl text-blue-400" />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Notifications
              </h1>

              <p className="mt-1 text-sm text-gray-400">
                Stay updated with your account activity.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => fetchNotifications(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-700 px-4 py-2.5 text-sm transition hover:bg-gray-800 disabled:opacity-50"
        >
          <FiRefreshCw
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">
                Total Notifications
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {notifications.length}
              </h2>
            </div>

            <FiInbox className="text-3xl text-blue-400" />
          </div>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">
                Unread Notifications
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {unreadCount}
              </h2>
            </div>

            <FiBell className="text-3xl text-yellow-400" />
          </div>
        </div>
      </div>

      {/* Actions and Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-800 bg-gray-900 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item.value
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0 || actionLoading === "all"}
            className="flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 text-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiCheckCircle />
            Mark all read
          </button>

          <button
            onClick={handleDeleteAll}
            disabled={
              notifications.length === 0 ||
              actionLoading === "delete-all"
            }
            className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiTrash2 />
            Delete all
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Notifications List */}
      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
        <div className="border-b border-gray-800 px-5 py-4">
          <h2 className="font-semibold">
            {filter === "all"
              ? "All Notifications"
              : filter === "unread"
                ? "Unread Notifications"
                : "Read Notifications"}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {filteredNotifications.length} notification(s)
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <FiRefreshCw className="animate-spin text-2xl text-blue-400" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <FiInbox className="mb-4 text-5xl text-gray-600" />

            <h3 className="text-lg font-semibold">
              No notifications found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {filter === "unread"
                ? "You're all caught up!"
                : "Your notifications will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {filteredNotifications.map((notification) => {
              const style =
                notificationStyles[notification.type] ||
                notificationStyles.system;

              const Icon = style.icon;

              return (
                <div
                  key={notification._id}
                  className={`flex flex-col gap-4 p-5 transition hover:bg-gray-800/40 sm:flex-row sm:items-start ${
                    !notification.isRead
                      ? "bg-blue-500/[0.03]"
                      : ""
                  }`}
                >
                  {/* Notification Icon */}
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.background}`}
                  >
                    <Icon className={`text-xl ${style.color}`} />
                  </div>

                  {/* Notification Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-100">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-6 text-gray-400">
                      {notification.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span>{style.label}</span>

                      <span className="flex items-center gap-1">
                        <FiClock />
                        {formatDate(notification.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Notification Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    {!notification.isRead && (
                      <button
                        onClick={() =>
                          handleMarkAsRead(notification._id)
                        }
                        disabled={
                          actionLoading === notification._id
                        }
                        title="Mark as read"
                        className="rounded-lg p-2 text-green-400 transition hover:bg-green-500/10 disabled:opacity-40"
                      >
                        <FiCheck />
                      </button>
                    )}

                    <button
                      onClick={() =>
                        handleDelete(notification._id)
                      }
                      disabled={
                        actionLoading === notification._id
                      }
                      title="Delete notification"
                      className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
