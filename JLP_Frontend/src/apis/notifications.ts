import { apiService } from "./api-config";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

// Types for notifications
export interface NotificationItem {
  id: string;
  userId?: string;
  content?: string;
  createdAt?: string | null;
  read?: boolean;
  action?: 'delete' | 'update';
}

// Base API path for notifications
const BASE_PATH = "/notifications";

// Creating WebSocket connection
let stompClient: Client | null = null;

export const connectToNotificationSocket = (userId: string, onMessageReceived: (notification: NotificationItem) => void) => {
  if (stompClient) {
    return; // Already connected
  }

  const socket = new SockJS(`${import.meta.env.VITE_API_BASE_URL}/ws`);
  stompClient = new Client({
    webSocketFactory: () => socket,
    debug: (str) => {
      if (import.meta.env.DEV) {
        console.log(str);
      }
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
  });
  stompClient.onConnect = () => {
    // Subscribe to user-specific notification topics
    stompClient?.subscribe(`/topic/notifications/${userId}`, (message) => {
      const notification = JSON.parse(message.body);
      console.log("New notification received:", notification);
      onMessageReceived(notification);
    });

    // Subscribe to notification status updates
    stompClient?.subscribe(`/topic/notifications/update/${userId}`, (message) => {
      const notification = JSON.parse(message.body);
      onMessageReceived(notification);
    });

    // Subscribe to notification deletion events
    stompClient?.subscribe(`/topic/notifications/delete/${userId}`, (message) => {
      // The message body contains the ID of the deleted notification
      const notificationId = message.body;
      console.log("Notification deleted:", notificationId);
      onMessageReceived({ id: notificationId, action: 'delete' });
    });

    // Subscribe to refresh notifications
    stompClient?.subscribe(`/topic/notifications/refresh/${userId}`, () => {
      // Trigger a refresh of notifications
      notificationApi.getNotifications().catch(console.error);
    });
  };

  stompClient.onStompError = (frame) => {
    console.error('STOMP error', frame);
  };

  stompClient.activate();
};

export const disconnectFromNotificationSocket = () => {
  if (stompClient && stompClient.connected) {
    stompClient.deactivate();
    stompClient = null;
  }
};

// Notification API services
export const notificationApi = {
  // Get all notifications for the current user
  getNotifications: async () => {
    const response = await apiService.get(BASE_PATH);
    console.log("Notifications fetched:", response.data);
    return response.data;
  },

  // Mark a notification as read
  markAsRead: async (notificationId: string) => {
    const response = await apiService.put(`${BASE_PATH}/${notificationId}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await apiService.put(`${BASE_PATH}/mark-all-read`);
    return response.data;
  },

  // Delete a notification
  deleteNotification: async (notificationId: string) => {
    const response = await apiService.delete(`${BASE_PATH}/${notificationId}`);
    return response.data;
  },

  // Delete multiple notifications
  deleteMultipleNotifications: async (notificationIds: string[]) => {
    const response = await apiService.delete(`${BASE_PATH}/batch`, { data: notificationIds });
    return response.data;
  }
};