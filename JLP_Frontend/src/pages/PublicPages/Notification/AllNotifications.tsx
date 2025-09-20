import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AppContext";
import {
  Bell,
  MessageSquare,
  ArrowLeft,
  Trash2,
  CheckSquare,
  Square,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  connectToNotificationSocket,
  disconnectFromNotificationSocket,
  notificationApi,
  NotificationItem,
} from "../../../apis/notifications";

// Format the time of notifications
const formatNotificationTime = (dateString: string | null): string => {
  if (!dateString) return "Just now";

  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)} days ago`;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

// Helper function to sort notifications by date (newest first)
const sortNotificationsByDate = (
  notifications: NotificationItem[]
): NotificationItem[] => {
  return [...notifications].sort((a, b) => {
    // If either notification has no createdAt date, handle it
    if (!a.createdAt && !b.createdAt) return 0; // both null or undefined, treat as equal
    if (!a.createdAt) return -1; // null dates are considered newest
    if (!b.createdAt) return 1; // null dates are considered newest

    // Otherwise sort by date descending (newest first)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
};

export default function AllNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    []
  );
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch notifications on component mount
  useEffect(() => {
    if (user?.userId) {
      fetchNotifications();

      // Connect to WebSocket for real-time notifications
      connectToNotificationSocket(user.userId, handleNewNotification);

      return () => {
        disconnectFromNotificationSocket();
      };
    }
  }, [user?.userId]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const data = await notificationApi.getNotifications();
      // Sort notifications by date (newest first) before setting state
      setNotifications(sortNotificationsByDate(data));
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewNotification = (notification: NotificationItem) => {
    setNotifications((prevNotifications) => {
      let updatedNotifications;

      if (notification.action === "delete") {
        updatedNotifications = prevNotifications.filter(
          (n) => n.id !== notification.id
        );
      } else {
        // Handles new notifications and updates
        const existingNotificationIndex = prevNotifications.findIndex(
          (n) => n.id === notification.id
        );

        if (existingNotificationIndex !== -1) {
          // Update existing notification
          updatedNotifications = [...prevNotifications];
          updatedNotifications[existingNotificationIndex] = {
            ...updatedNotifications[existingNotificationIndex],
            ...notification,
            action: undefined, // Clear action property after processing
          };
        } else {
          // Add new notification
          const newNotificationWithDefaults = {
            read: false,
            ...notification,
            action: undefined, // Clear action property
          };
          updatedNotifications = [
            newNotificationWithDefaults,
            ...prevNotifications,
          ];
        }
      }

      return sortNotificationsByDate(updatedNotifications);
    });
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationApi.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  // Toggle selection mode
  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedNotifications([]);
  };

  // Toggle selection of a notification
  const toggleNotificationSelection = (notificationId: string) => {
    setSelectedNotifications((prev) => {
      if (prev.includes(notificationId)) {
        return prev.filter((id) => id !== notificationId);
      } else {
        return [...prev, notificationId];
      }
    });
  };

  // Select all notifications
  const selectAllNotifications = () => {
    if (selectedNotifications.length === notifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map((n) => n.id));
    }
  };

  // Delete a single notification
  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await notificationApi.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  // Delete selected notifications
  const handleDeleteSelectedNotifications = async () => {
    if (selectedNotifications.length === 0) return;

    setIsDeleting(true);
    try {
      // Delete each notification individually
      for (const id of selectedNotifications) {
        await notificationApi.deleteNotification(id);
      }

      // Update local state
      setNotifications((prev) =>
        prev.filter((n) => !selectedNotifications.includes(n.id))
      );
      setSelectedNotifications([]);
      setIsSelectionMode(false);
    } catch (error) {
      console.error("Failed to delete selected notifications:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Get notification icon based on content
  const getNotificationIcon = (content?: string) => {
    // Allow content to be undefined
    if (content && content.includes("commented")) {
      return <MessageSquare className="w-5 h-5" />;
    }
    return <Bell className="w-5 h-5" />;
  };

  const getNotificationIconColor = (content?: string) => {
    // Allow content to be undefined
    if (!content) {
      return "bg-gray-100 text-gray-600"; // Default for undefined content
    }
    if (content.includes("commented")) {
      return "bg-green-100 text-green-600";
    }
    if (content.includes("exam")) {
      return "bg-purple-100 text-purple-600";
    }
    if (content.includes("resource")) {
      return "bg-yellow-100 text-yellow-600";
    }
    return "bg-blue-100 text-blue-600";
  };

  // Count unread notifications
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/" className="mr-4">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold">All Notifications</h1>
        </div>

        <div className="flex space-x-4">
          {/* Toggle selection mode button */}
          {notifications.length > 0 && (
            <button
              className={`text-sm font-medium ${
                isSelectionMode
                  ? "text-blue-800 bg-blue-50 px-3 py-1 rounded"
                  : "text-blue-600 hover:text-blue-800"
              }`}
              onClick={toggleSelectionMode}
            >
              {isSelectionMode ? "Cancel" : "Select"}
            </button>
          )}

          {/* Mark all as read button */}
          {unreadCount > 0 && !isSelectionMode && (
            <button
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}

          {/* Delete selected button */}
          {isSelectionMode && selectedNotifications.length > 0 && (
            <button
              className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center"
              onClick={handleDeleteSelectedNotifications}
              disabled={isDeleting}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              {isDeleting
                ? "Deleting..."
                : `Delete (${selectedNotifications.length})`}
            </button>
          )}

          {/* Select all button */}
          {isSelectionMode && notifications.length > 0 && (
            <button
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              onClick={selectAllNotifications}
            >
              {selectedNotifications.length === notifications.length
                ? "Deselect All"
                : "Select All"}
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : notifications.length > 0 ? (
        <div className="bg-white rounded-lg shadow-md divide-y divide-gray-100">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 hover:bg-blue-50 transition-colors ${
                !notification.read ? "bg-blue-50/30" : ""
              } relative group`}
            >
              <div className="flex items-start space-x-4">
                {isSelectionMode && (
                  <div
                    className="flex items-center justify-center cursor-pointer"
                    onClick={() => toggleNotificationSelection(notification.id)}
                  >
                    {selectedNotifications.includes(notification.id) ? (
                      <CheckSquare className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                )}

                <div
                  className={`h-12 w-12 rounded-full ${getNotificationIconColor(
                    notification.content
                  )} flex items-center justify-center shadow-sm`}
                >
                  {getNotificationIcon(notification.content)}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800">{notification.content}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {notification.createdAt
                      ? formatNotificationTime(notification.createdAt)
                      : "Just now"}
                  </p>
                </div>

                <div className="flex space-x-2">
                  {!notification.read && !isSelectionMode && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Mark as read
                    </button>
                  )}
                  {!isSelectionMode && (
                    <button
                      onClick={() => handleDeleteNotification(notification.id)}
                      className="text-xs text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <div className="mx-auto w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <Bell className="w-8 h-8 text-blue-300" />
          </div>
          <h2 className="text-xl font-medium text-gray-700">
            No notifications
          </h2>
          <p className="text-gray-500 mt-2">
            You don't have any notifications yet.
          </p>
        </div>
      )}
    </div>
  );
}
