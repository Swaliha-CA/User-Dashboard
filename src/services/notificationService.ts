import type { AppNotification, NotificationType, OrderStatus } from "@/types";
import { STORAGE_KEYS, storage } from "@/utils/storage";
import { delay, uid } from "./http";
import { MOCK_ANNOUNCEMENTS } from "./mockData";

function load(): AppNotification[] {
  return storage.get<AppNotification[]>(STORAGE_KEYS.notifications, []);
}

function save(items: AppNotification[]): void {
  storage.set(STORAGE_KEYS.notifications, items);
}

const STATUS_NOTIFICATIONS: Record<
  OrderStatus,
  { type: NotificationType; title: string; message: (code: string) => string } | null
> = {
  RECEIVED: {
    type: "ORDER_CONFIRMED",
    title: "Order confirmed",
    message: (code: string) => `Your order ${code} has been received by the canteen.`,
  },
  COMPLETED: {
    type: "ORDER_COMPLETED",
    title: "Order completed",
    message: (code: string) => `Thanks! Order ${code} has been collected.`,
  },
  CANCELLED: {
    type: "ORDER_CANCELLED",
    title: "Order cancelled",
    message: (code: string) => `Order ${code} was cancelled.`,
  },
};

export const notificationService = {
  async list(): Promise<AppNotification[]> {
    const seed = load();
    if (seed.length === 0) {
      const seeded: AppNotification[] = MOCK_ANNOUNCEMENTS.map((a) => ({
        id: uid("ntf"),
        type: "ANNOUNCEMENT",
        title: a.title,
        message: a.body,
        createdAt: a.createdAt,
        read: false,
      }));
      save(seeded);
      return delay(seeded, 150);
    }
    return delay(
      [...seed].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      150,
    );
  },

  async markRead(id: string): Promise<void> {
    save(load().map((n) => (n.id === id ? { ...n, read: true } : n)));
    return delay(undefined, 80);
  },

  async markAllRead(): Promise<void> {
    save(load().map((n) => ({ ...n, read: true })));
    return delay(undefined, 80);
  },

  pushOrderStatus(orderCode: string, orderId: string, status: OrderStatus): AppNotification | null {
    const cfg = STATUS_NOTIFICATIONS[status];
    if (!cfg) return null;
    const notification: AppNotification = {
      id: uid("ntf"),
      type: cfg.type,
      title: cfg.title,
      message: cfg.message(orderCode),
      createdAt: new Date().toISOString(),
      read: false,
      orderId,
    };
    save([notification, ...load()]);
    return notification;
  },
};
