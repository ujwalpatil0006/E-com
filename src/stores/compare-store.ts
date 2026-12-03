import { create } from "zustand";
import { persist } from "zustand/middleware";

export const COMPARE_LIMIT = 4;

export type CompareItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  addedAt: number;
};

type CompareState = {
  items: CompareItem[];
  toggle: (item: Omit<CompareItem, "addedAt">) => boolean;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const state = get();
        const exists = state.items.some((entry) => entry.productId === item.productId);

        if (exists) {
          set({ items: state.items.filter((entry) => entry.productId !== item.productId) });
          return false;
        }

        if (state.items.length >= COMPARE_LIMIT) {
          return false;
        }

        set({ items: [{ ...item, addedAt: Date.now() }, ...state.items] });
        return true;
      },
      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.productId !== productId),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "velora-compare", version: 1 },
  ),
);
