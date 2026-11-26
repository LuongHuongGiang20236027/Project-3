import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

const STORAGE_PREFIX = 'selfmoney_notifications_';
const MAX_NOTIFICATIONS = 50;

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const storageKey = `${STORAGE_PREFIX}${userId}`;

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Khi đổi user, tải lại thông báo của user đó
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setNotifications(saved ? JSON.parse(saved) : []);
    } catch {
      setNotifications([]);
    }
  }, [storageKey]);

  // Lưu vào localStorage khi danh sách thay đổi
  const persistNotifications = useCallback((list) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch (e) {
      console.warn('Không thể lưu thông báo vào localStorage', e);
    }
  }, [storageKey]);

  // Thêm thông báo mới (chống trùng lặp theo id hoặc title+message)
  const addNotification = useCallback(
    ({ id, title, message, type = 'info', link = null }) => {
      const notifId = id || `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      setNotifications((prev) => {
        const exists = prev.some((n) => n.id === notifId || (n.title === title && n.message === message));
        if (exists) return prev;

        const newItem = {
          id: notifId,
          title,
          message,
          type, // 'recurring' | 'warning' | 'transaction' | 'budget' | 'success' | 'reminder' | 'info'
          link,
          time: new Date().toISOString(),
          isRead: false,
        };

        const next = [newItem, ...prev].slice(0, MAX_NOTIFICATIONS);
        persistNotifications(next);
        return next;
      });
    },
    [persistNotifications]
  );

  function MAX_DIGITS_LIMIT() {
    return MAX_NOTIFICATIONS;
  }

  // Đánh dấu 1 thông báo là đã đọc
  const markAsRead = useCallback(
    (id) => {
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
        persistNotifications(next);
        return next;
      });
    },
    [persistNotifications]
  );

  // Đánh dấu tất cả là đã đọc
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, isRead: true }));
      persistNotifications(next);
      return next;
    });
  }, [persistNotifications]);

  // Xóa 1 thông báo
  const removeNotification = useCallback(
    (id) => {
      setNotifications((prev) => {
        const next = prev.filter((n) => n.id !== id);
        persistNotifications(next);
        return next;
      });
    },
    [persistNotifications]
  );

  // Xóa tất cả thông báo
  const clearAll = useCallback(() => {
    setNotifications([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {}
  }, [storageKey]);

  // Số lượng chưa đọc
  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.isRead).length;
  }, [notifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
