import type { User } from "@/types";
import { STORAGE_KEYS, storage } from "@/utils/storage";
import { delay } from "./http";

export const profileService = {
  async update(update: Pick<User, "phone" | "avatarUrl">): Promise<User> {
    const current = storage.get<User | null>(STORAGE_KEYS.user, null);
    if (!current) throw new Error("Not signed in.");
    const next: User = { ...current, ...update };
    storage.set(STORAGE_KEYS.user, next);
    return delay(next, 200);
  },
  async changePassword(current: string, next: string): Promise<void> {
    if (!current || !next) throw new Error("Both fields are required.");
    if (next.length < 6) throw new Error("Password must be at least 6 characters.");
    return delay(undefined, 250);
  },
};
