// Domain types shared across services, contexts, and components.

export type UserRole = "student" | "faculty";

export interface User {
  id: string;
  name: string;
  email: string;
  admissionNumber: string; // or employee ID for faculty
  role: UserRole;
  department: string;
  academicYear?: string; // for students
  phone: string;
  avatarUrl?: string;
}

export type MenuCategory =
  | "Breakfast"
  | "Lunch"
  | "Snacks"
  | "Beverages"
  | "Special Meals";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  preparationTimeMinutes: number;
  available: boolean;
  isVegetarian: true; // college serves only vegetarian food
  imageUrl: string;
  isTodaysSpecial?: boolean;
  popularity?: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export type PaymentMethod = "UPI" | "CASH";
export type PaymentStatus = "PAID" | "PENDING";

export interface Payment {
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
}

export type OrderStatus = "RECEIVED" | "COMPLETED" | "CANCELLED";

export interface OrderItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderQr {
  qrId: string;
  token: string;
  payload: string; // JSON-stringified secure QR payload
  used: boolean;
  issuedAt: string;
  usedAt?: string;
}

export interface Order {
  id: string;
  shortCode: string;
  token: string;
  qr: OrderQr;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  payment: Payment;
  orderedAt: string;
  notes?: string;
}

export type NotificationType =
  | "ORDER_CONFIRMED"
  | "ORDER_PREPARING"
  | "ORDER_READY"
  | "ORDER_COMPLETED"
  | "ORDER_CANCELLED"
  | "ANNOUNCEMENT";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  orderId?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface CanteenInfo {
  name: string;
  phone: string;
  email: string;
  workingHours: { day: string; hours: string }[];
  faqs: { q: string; a: string }[];
}

export interface LoginCredentials {
  identifier: string; // email or admission/employee id
  password: string;
  rememberMe: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
}