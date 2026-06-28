import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppNotification, OrderStatus } from "@/types";
import { notificationService } from "@/services/notificationService";

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  pushOrderStatus: (orderCode: string, orderId: string, status: OrderStatus) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const refresh = useCallback(async () => {
    const list = await notificationService.list();
    setNotifications(list);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const markRead = useCallback(
    async (id: string) => {
      await notificationService.markRead(id);
      await refresh();
    },
    [refresh],
  );

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead();
    await refresh();
  }, [refresh]);

  const pushOrderStatus = useCallback(
    (orderCode: string, orderId: string, status: OrderStatus) => {
      const created = notificationService.pushOrderStatus(orderCode, orderId, status);
      if (created) setNotifications((prev) => [created, ...prev]);
    },
    [],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<NotificationContextValue>(
    () => ({ notifications, unreadCount, refresh, markRead, markAllRead, pushOrderStatus }),
    [notifications, unreadCount, refresh, markRead, markAllRead, pushOrderStatus],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
