import type { MenuItem } from "@/types";
import { MOCK_MENU } from "./mockData";
import { delay } from "./http";

export const menuService = {
  async getAll(): Promise<MenuItem[]> {
    return delay(MOCK_MENU, 250);
  },
  async getToday(): Promise<MenuItem[]> {
    return delay(MOCK_MENU, 250);
  },
  async getById(id: string): Promise<MenuItem | undefined> {
    return delay(MOCK_MENU.find((m) => m.id === id), 150);
  },
};
