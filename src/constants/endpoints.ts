// Centralized API endpoint configuration.
// Replace BASE_URL and paths when wiring to the real backend.

export const API_BASE_URL = "/api";

export const ENDPOINTS = {
  auth: {
    login: `${API_BASE_URL}/auth/login`,
    logout: `${API_BASE_URL}/auth/logout`,
    forgotPassword: `${API_BASE_URL}/auth/forgot-password`,
    me: `${API_BASE_URL}/auth/me`,
  },
  menu: {
    list: `${API_BASE_URL}/menu`,
    byId: (id: string) => `${API_BASE_URL}/menu/${id}`,
    today: `${API_BASE_URL}/menu/today`,
  },
  orders: {
    list: `${API_BASE_URL}/orders`,
    create: `${API_BASE_URL}/orders`,
    byId: (id: string) => `${API_BASE_URL}/orders/${id}`,
    cancel: (id: string) => `${API_BASE_URL}/orders/${id}/cancel`,
    receipt: (id: string) => `${API_BASE_URL}/orders/${id}/receipt`,
  },
  notifications: {
    list: `${API_BASE_URL}/notifications`,
    markRead: (id: string) => `${API_BASE_URL}/notifications/${id}/read`,
    markAllRead: `${API_BASE_URL}/notifications/read-all`,
  },
  profile: {
    get: `${API_BASE_URL}/profile`,
    update: `${API_BASE_URL}/profile`,
    changePassword: `${API_BASE_URL}/profile/password`,
    avatar: `${API_BASE_URL}/profile/avatar`,
  },
  announcements: {
    list: `${API_BASE_URL}/announcements`,
  },
  canteen: {
    info: `${API_BASE_URL}/canteen/info`,
  },
} as const;