import type { Announcement, CanteenInfo } from "@/types";
import { MOCK_ANNOUNCEMENTS, MOCK_CANTEEN_INFO } from "./mockData";
import { delay } from "./http";

export const canteenService = {
  async getInfo(): Promise<CanteenInfo> {
    return delay(MOCK_CANTEEN_INFO, 100);
  },
  async getAnnouncements(): Promise<Announcement[]> {
    return delay(MOCK_ANNOUNCEMENTS, 100);
  },
};
