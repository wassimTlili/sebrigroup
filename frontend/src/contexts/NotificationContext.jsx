import { createContext, useState, useEffect, useCallback, useContext, useRef } from 'react';
import { AuthContext } from './AuthContext';
import {
  getNotifications as apiGetNotifications,
  getUnreadCount as apiGetUnreadCount,
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead,
  deleteNotification as apiDeleteNotification,
  deleteAllNotifications as apiDeleteAll,
} from '../api/notifications';

export const NotificationContext = createContext(null);

const POLL_INTERVAL = 30000; // 30s

export function NotificationProvider({ children }) {
  const { user, token } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef(null);

  const refreshUnread = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await apiGetUnreadCount();
      setUnreadCount(res.data.data.count);
    } catch {
      // ignore
    }
  }, [token, user]);

  const fetchRecent = useCallback(async () => {
    if (!token || !user) return;
    setLoading(true);
    try {
      const res = await apiGetNotifications({ limit: 10 });
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  const markAsRead = async (id) => {
    await apiMarkAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lu: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllAsRead = async () => {
    await apiMarkAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
    setUnreadCount(0);
  };

  const deleteNotification = async (id) => {
    await apiDeleteNotification(id);
    setNotifications((prev) => {
      const target = prev.find((n) => n.id === id);
      if (target && !target.lu) setUnreadCount((c) => Math.max(0, c - 1));
      return prev.filter((n) => n.id !== id);
    });
  };

  const deleteAll = async () => {
    await apiDeleteAll();
    setNotifications([]);
    setUnreadCount(0);
  };

  useEffect(() => {
    if (!token || !user) {
      setNotifications([]);
      setUnreadCount(0);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return undefined;
    }
    refreshUnread();
    intervalRef.current = setInterval(refreshUnread, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [token, user, refreshUnread]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchRecent,
        refreshUnread,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        deleteAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
