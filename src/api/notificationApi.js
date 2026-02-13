import axiosInstance from './axiosInstance';

// ============================================
// Dummy Data Mode - Set to false when backend is ready
// ============================================
const USE_DUMMY_DATA = true;

// Dummy notifications data (frontend model)
let dummyNotifications = [
  {
    id: 1,
    userId: 2,
    title: 'Welcome to InsureHub!',
    message: 'Thank you for registering. Explore our policies to get started.',
    type: 'INFO',
    isRead: false,
    createdAt: '2024-01-10T09:00:00'
  },
  {
    id: 2,
    userId: 2,
    title: 'New Health Policies Available',
    message: 'Check out our new comprehensive health coverage plans.',
    type: 'PROMO',
    isRead: false,
    createdAt: '2024-01-12T14:30:00'
  }
];

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================
// Backend model mappers
// Backend Notification: { id, userId, message, type, status }
// Frontend Notification: { id, userId, title, message, type, isRead, createdAt }
// ============================================
const encodeMessage = (title, message) => {
  if (!title) return message;
  return `${title}::${message}`;
};

const decodeMessage = (rawMessage) => {
  if (!rawMessage) return { title: 'Notification', message: '' };
  const parts = rawMessage.split('::');
  if (parts.length >= 2) {
    return { title: parts[0], message: parts.slice(1).join('::') };
  }
  return { title: 'Notification', message: rawMessage };
};

const mapFromBackend = (notification) => {
  const decoded = decodeMessage(notification.message);
  return {
    id: notification.id,
    userId: notification.userId,
    title: decoded.title,
    message: decoded.message,
    type: (notification.type || 'INFO').toUpperCase(),
    isRead: notification.status?.toUpperCase() === 'READ',
    createdAt: new Date().toISOString()
  };
};

const mapToBackend = (notificationData) => {
  return {
    userId: notificationData.userId,
    message: encodeMessage(notificationData.title, notificationData.message),
    type: notificationData.type || 'INFO'
  };
};

// ============================================
// GET /api/notifications - Get all notifications (Admin)
// ============================================
export const getAllNotifications = async () => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return [...dummyNotifications];
  }
  
  const response = await axiosInstance.get('/api/notifications');
  return response.data.map(mapFromBackend);
};

// ============================================
// GET /api/notifications/user/{userId} - Get user's notifications
// ============================================
export const getNotificationsByUserId = async (userId) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    return dummyNotifications.filter(n => 
      n.userId === parseInt(userId) || n.userId === userId || n.userId === 'all'
    );
  }
  
  const response = await axiosInstance.get(`/api/notifications/user/${userId}`);
  return response.data.map(mapFromBackend);
};

// ============================================
// POST /api/notifications/send - Create notification (Admin)
// ============================================
export const createNotification = async (notificationData) => {
  if (USE_DUMMY_DATA) {
    await delay(400);
    const newNotification = {
      id: Date.now(),
      userId: notificationData.userId || 'all',
      title: notificationData.title,
      message: notificationData.message,
      type: notificationData.type || 'INFO',
      isRead: false,
      createdAt: new Date().toISOString()
    };
    dummyNotifications.push(newNotification);
    return newNotification;
  }
  
  const payload = mapToBackend(notificationData);
  const response = await axiosInstance.post('/api/notifications/send', payload);
  return mapFromBackend(response.data);
};

// ============================================
// Mark as read - backend not available (client-side only for now)
// ============================================
export const markAsRead = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(200);
    const index = dummyNotifications.findIndex(n => n.id === parseInt(id));
    if (index !== -1) {
      dummyNotifications[index].isRead = true;
    }
    return dummyNotifications[index];
  }
  
  return { success: true };
};

// ============================================
// Mark all as read - backend not available (client-side only for now)
// ============================================
export const markAllAsRead = async (userId) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    dummyNotifications = dummyNotifications.map(n => {
      if (n.userId === parseInt(userId) || n.userId === userId || n.userId === 'all') {
        return { ...n, isRead: true };
      }
      return n;
    });
    return { success: true };
  }
  
  return { success: true };
};

// ============================================
// Delete notification - backend not available (client-side only)
// ============================================
export const deleteNotification = async (id) => {
  if (USE_DUMMY_DATA) {
    await delay(300);
    const index = dummyNotifications.findIndex(n => n.id === parseInt(id));
    if (index !== -1) {
      dummyNotifications.splice(index, 1);
    }
    return true;
  }
  
  return true;
};

// ============================================
// Helper: Add notification locally (for real-time updates)
// ============================================
export const addLocalNotification = (notification) => {
  const newNotification = {
    id: Date.now(),
    ...notification,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  dummyNotifications.unshift(newNotification);
  return newNotification;
};

// ============================================
// Export all functions as default object too
// ============================================
const notificationApi = {
  getAllNotifications,
  getNotificationsByUserId,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  addLocalNotification
};

export default notificationApi;
