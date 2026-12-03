import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RecentItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  viewedAt: number;
};

type RecentState = {
  items: RecentItem[];
  track: (item: Omit<RecentItem, "viewedAt">) => void;
  clear: () => void;
};

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      items: [],
      track: (item) =>
        set((state) => ({
          items: [
            { ...item, viewedAt: Date.now() },
            ...state.items.filter((entry) => entry.productId !== item.productId),
          ].slice(0, 12),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "velora-recent", version: 1 },
  ),
);
