import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

const STORAGE_PREFIX = 'selfmoney_notifications_';
const MAX_NOTIFICATIONS = 50;

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const storageKey = `${STORAGE_PREFIX}${userId}`;

  const [permissionState, setPermissionState] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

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

  // Gửi thông báo hệ thống trực tiếp đến điện thoại (iOS 16.4+ standalone PWA & Android Chrome)
  const sendSystemNotification = useCallback(({ title, message, link }) => {
    if (typeof window === 'undefined') return;
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, {
            body: message,
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            tag: `selfmoney_${Date.now()}`,
            data: { link: link || '/' },
          });
        }).catch(() => {
          try {
            new Notification(title, { body: message, icon: '/icon-192.png' });
          } catch {}
        });
      } else {
        new Notification(title, { body: message, icon: '/icon-192.png' });
      }
    } catch (e) {
      console.warn('System notification error:', e);
    }
  }, []);

  // Yêu cầu quyền thông báo từ người dùng
  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { success: false, reason: 'unsupported' };
    }

    // Kiểm tra nếu là thiết bị iOS
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

    if (isIos && !isStandalone) {
      return { success: false, reason: 'ios_needs_pwa' };
    }

    try {
      const res = await Notification.requestPermission();
      setPermissionState(res);
      if (res === 'granted') {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        sendSystemNotification({
          title: 'SelfMoney 🌸',
          message: isMobile
            ? 'Đã bật thông báo thành công! Các lời nhắc và cảnh báo chi tiêu sẽ được gửi đến điện thoại.'
            : 'Đã bật thông báo trên máy tính thành công! Lời nhắc và cảnh báo chi tiêu sẽ hiển thị ngay trên màn hình.',
          link: '/',
        });
        return { success: true, permission: res };
      }
      return { success: false, reason: res };
    } catch (err) {
      console.warn('Permission error:', err);
      return { success: false, reason: 'error', error: err };
    }
  }, [sendSystemNotification]);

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
          type, // 'recurring' | 'warning' | 'transaction' | 'budget' | 'success' | 'reminder' | 'savings' | 'info'
          link,
          time: new Date().toISOString(),
          isRead: false,
        };

        const next = [newItem, ...prev].slice(0, MAX_NOTIFICATIONS);
        persistNotifications(next);

        // Bắn thông báo nảy lên màn hình điện thoại
        sendSystemNotification({ title, message, link });

        return next;
      });
    },
    [persistNotifications, sendSystemNotification]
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
        permissionState,
        requestPermission,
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
