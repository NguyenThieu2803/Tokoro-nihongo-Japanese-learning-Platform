import { useState, useEffect, useRef } from "react";
import { Bell, MessageSquare, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AppContext";
import {  useNavigate } from "react-router-dom";
import { connectToNotificationSocket, disconnectFromNotificationSocket, notificationApi, NotificationItem } from "../../apis/notifications";

// Format the time of notifications
const formatNotificationTime = (dateString: string | null): string => {
  if (!dateString) return "Just now";
  
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return date.toLocaleDateString();
};

// Helper function to sort notifications by date (newest first)
const sortNotificationsByDate = (notifications: NotificationItem[]): NotificationItem[] => {
  return [...notifications].sort((a, b) => {
    // If either notification has no createdAt date, handle it
    if (!a.createdAt && !b.createdAt) return 0; // both null or undefined, treat as equal
    if (!a.createdAt) return -1; // null dates are considered newest
    if (!b.createdAt) return 1;  // null dates are considered newest
    
    // Otherwise sort by date descending (newest first)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
};

export default function NotificationCenter() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Get notification count
  const notificationCount = notifications.filter(n => !n.read).length;
  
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

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationApi.getNotifications();
      // Sort notifications by date (newest first) before setting state
      setNotifications(sortNotificationsByDate(data));
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  const handleNewNotification = (notification: NotificationItem) => {
    if (notification.action === 'delete') {
      // Always fetch from API to ensure sync with AllNotifications
      fetchNotifications();
      setNotifications(prevNotifications => prevNotifications.filter(n => n.id !== notification.id));
    } else {
      setNotifications(prevNotifications => {
        let updatedNotifications;
        // Handles new notifications and updates
        const existingNotificationIndex = prevNotifications.findIndex(n => n.id === notification.id);
        if (existingNotificationIndex !== -1) {
          // Update existing notification
          updatedNotifications = [...prevNotifications];
          updatedNotifications[existingNotificationIndex] = { 
            ...updatedNotifications[existingNotificationIndex],
            ...notification,
            action: undefined // Clear action property after processing
          };
        } else {
          // Add new notification
          const newNotificationWithDefaults = { 
            read: false, 
            ...notification, 
            action: undefined // Clear action property
          };
          updatedNotifications = [newNotificationWithDefaults, ...prevNotifications];
        }
        return sortNotificationsByDate(updatedNotifications);
      });
    }
  };

  const handleMarkAsRead = async (notificationId: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent closing the dropdown
    try {
      await notificationApi.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const handleDeleteNotification = async (notificationId: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent closing the dropdown
    try {
      await notificationApi.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const handleViewAllNotifications = () => {
    setShowNotifications(false);
    navigate('/notifications');
  };

  // Get notification icon based on content
  const getNotificationIcon = (content?: string) => { // Allow content to be undefined
    if (content && content.includes("commented")) {
      return <MessageSquare size={16} />;
    }
    return <Bell size={16} />;
  };

  const getNotificationIconColor = (content?: string) => { // Allow content to be undefined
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

  return (
    <div className="relative" ref={notificationRef}>
      <button
        className="p-2 hover:bg-blue-50 rounded-full relative transition-colors"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {notificationCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-sm">
            {notificationCount > 9 ? "9+" : notificationCount}
          </span>
        )}
      </button>

      {/* Notifications dropdown */}
      {showNotifications && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg z-50 border border-blue-100 overflow-hidden">
          <div className="p-3 border-b border-blue-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-white">
            <h3 className="font-medium text-blue-800">Notifications</h3>
            {notificationCount > 0 && (
              <button
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              <div>
                {notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification.id}
                    className="w-full text-left p-3 hover:bg-blue-50 border-b border-gray-100 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300 relative group"
                  >
                    <div className="flex items-start">
                      <div className={`h-9 w-9 rounded-full ${getNotificationIconColor(notification.content)} flex items-center justify-center mr-3 shadow-sm`}>
                        {getNotificationIcon(notification.content)}
                      </div>
                      <div 
                        className="flex-1"
                        onClick={(e) => !notification.read && handleMarkAsRead(notification.id, e)}
                      >
                        <p className="text-sm font-medium">
                          {notification.content}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {notification.createdAt ? formatNotificationTime(notification.createdAt) : "Just now"}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="h-2.5 w-2.5 rounded-full bg-blue-500 mt-1 shadow-sm"></div>
                      )}
                      <button
                        className="absolute right-3 top-3 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDeleteNotification(notification.id, e)}
                        title="Delete notification"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <Bell className="w-6 h-6 text-blue-300" />
                </div>
                <p className="text-sm">No new notifications</p>
              </div>
            )}
          </div>
          {notifications.length > 0 && (
            <div className="p-3 border-t border-blue-100 text-center bg-gradient-to-r from-white to-blue-50">
              <button 
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                onClick={handleViewAllNotifications}
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}