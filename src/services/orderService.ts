import type {
  CartItem,
  Order,
  OrderQr,
  OrderStatus,
  PaymentMethod,
} from "@/types";
import { STORAGE_KEYS, storage } from "@/utils/storage";
import { delay } from "./http";

interface CreateOrderInput {
  userId: string;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  notes?: string;
}

function loadOrders(): Order[] {
  return storage.get<Order[]>(STORAGE_KEYS.orders, []);
}

function saveOrders(orders: Order[]): void {
  storage.set(STORAGE_KEYS.orders, orders);
}

function randHex(len: number): string {
  const bytes = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, len)
    .toUpperCase();
}

function makeOrderId(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `ORD-${y}${m}${d}-${randHex(6)}`;
}

function nextTokenNumber(): string {
  const all = loadOrders();
  // sequence per day for readability
  const today = new Date().toISOString().slice(0, 10);
  const sameDay = all.filter((o) => o.orderedAt.slice(0, 10) === today).length;
  const n = sameDay + 1;
  return `T${String(n).padStart(3, "0")}`;
}

function makeQr(orderId: string, token: string): OrderQr {
  const qrId = `QR-${randHex(10)}`;
  const issuedAt = new Date().toISOString();
  const payload = JSON.stringify({
    orderId,
    token,
    qrId,
    timestamp: issuedAt,
    used: false,
  });
  return { qrId, token, payload, used: false, issuedAt };
}

export const orderService = {
  async listByUser(userId: string): Promise<Order[]> {
    const all = loadOrders().filter((o) => o.userId === userId);
    return delay(all.sort((a, b) => b.orderedAt.localeCompare(a.orderedAt)), 200);
  },

  async getById(id: string): Promise<Order | undefined> {
    return delay(loadOrders().find((o) => o.id === id), 150);
  },

  async create(input: CreateOrderInput): Promise<Order> {
    const now = new Date();
    const id = makeOrderId(now);
    const token = nextTokenNumber();
    const order: Order = {
      id,
      shortCode: id,
      token,
      qr: makeQr(id, token),
      userId: input.userId,
      items: input.items.map((i) => ({
        menuItemId: i.menuItem.id,
        name: i.menuItem.name,
        unitPrice: i.menuItem.price,
        quantity: i.quantity,
      })),
      totalAmount: input.items.reduce(
        (sum, i) => sum + i.menuItem.price * i.quantity,
        0,
      ),
      status: "RECEIVED",
      payment: {
        method: input.paymentMethod,
        status: input.paymentMethod === "UPI" ? "PAID" : "PENDING",
        paidAt: input.paymentMethod === "UPI" ? now.toISOString() : undefined,
      },
      orderedAt: now.toISOString(),
      notes: input.notes,
    };
    saveOrders([order, ...loadOrders()]);
    return delay(order, 350);
  },

  async cancel(id: string): Promise<Order | undefined> {
    const orders = loadOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    if (orders[idx].status !== "RECEIVED") {
      throw new Error("This order can no longer be cancelled from the app.");
    }
    orders[idx] = { ...orders[idx], status: "CANCELLED" };
    saveOrders(orders);
    return delay(orders[idx], 200);
  },

  /** Simulates an admin-side status update reflecting back to the user. */
  async updateStatus(id: string, status: OrderStatus): Promise<Order | undefined> {
    const orders = loadOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    const prev = orders[idx];
    const usedNow = status === "COMPLETED" && !prev.qr.used;
    orders[idx] = {
      ...prev,
      status,
      qr: usedNow
        ? { ...prev.qr, used: true, usedAt: new Date().toISOString() }
        : prev.qr,
      payment:
        status === "COMPLETED" && prev.payment.method === "CASH"
          ? { ...prev.payment, status: "PAID", paidAt: new Date().toISOString() }
          : prev.payment,
    };
    saveOrders(orders);
    return delay(orders[idx], 150);
  },

  /** Lookup by Order ID or Token (for staff manual entry / QR scan). */
  findByIdOrToken(value: string): Order | undefined {
    const v = value.trim().toUpperCase();
    if (!v) return undefined;
    return loadOrders().find(
      (o) => o.id.toUpperCase() === v || o.token.toUpperCase() === v,
    );
  },
};
