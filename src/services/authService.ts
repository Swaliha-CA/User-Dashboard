import type { LoginCredentials, User } from "@/types";
import { STORAGE_KEYS, storage } from "@/utils/storage";
import { delay } from "./http";

// Demo accounts. Replace with real auth API calls.
const DEMO_USERS: { user: User; password: string }[] = [
  {
    password: "student123",
    user: {
      id: "u-001",
      name: "Aarav Sharma",
      email: "aarav.sharma@college.edu",
      admissionNumber: "CS21B1042",
      role: "student",
      department: "Computer Science & Engineering",
      academicYear: "3rd Year",
      phone: "+91 98765 43210",
    },
  },
  {
    password: "faculty123",
    user: {
      id: "u-002",
      name: "Dr. Meera Iyer",
      email: "meera.iyer@college.edu",
      admissionNumber: "EMP-CSE-0188",
      role: "faculty",
      department: "Computer Science & Engineering",
      phone: "+91 98201 11122",
    },
  },
];

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const id = credentials.identifier.trim().toLowerCase();
    const match = DEMO_USERS.find(
      (entry) =>
        entry.user.email.toLowerCase() === id ||
        entry.user.admissionNumber.toLowerCase() === id,
    );
    if (!match || match.password !== credentials.password) {
      await delay(null, 400);
      throw new Error("Invalid credentials. Please check your ID and password.");
    }
    const user = match.user;
    storage.set(STORAGE_KEYS.user, user);
    storage.set(STORAGE_KEYS.session, {
      token: `demo-token-${user.id}`,
      rememberMe: credentials.rememberMe,
      issuedAt: new Date().toISOString(),
    });
    return delay(user, 300);
  },

  async logout(): Promise<void> {
    storage.remove(STORAGE_KEYS.user);
    storage.remove(STORAGE_KEYS.session);
    return delay(undefined, 150);
  },

  async forgotPassword(email: string): Promise<{ sent: true }> {
    if (!email.includes("@")) throw new Error("Enter a valid college email.");
    return delay({ sent: true as const }, 400);
  },

  getCurrentUser(): User | null {
    return storage.get<User | null>(STORAGE_KEYS.user, null);
  },

  /** Demo credential hints rendered in the login screen. */
  getDemoHints() {
    return DEMO_USERS.map((entry) => ({
      role: entry.user.role,
      identifier: entry.user.email,
      password: entry.password,
    }));
  },
};
