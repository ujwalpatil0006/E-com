import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WishlistItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  compareAtPrice: number | null;
  addedAt: number;
};

type WishlistState = {
  items: WishlistItem[];
  toggle: (item: Omit<WishlistItem, "addedAt">) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (item) =>
        set((state) => {
          const exists = state.items.some((entry) => entry.productId === item.productId);

          return {
            items: exists
              ? state.items.filter((entry) => entry.productId !== item.productId)
              : [{ ...item, addedAt: Date.now() }, ...state.items],
          };
        }),
      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.productId !== productId),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "velora-wishlist", version: 1 },
  ),
);

export const isWishlisted = (items: WishlistItem[], productId: string) =>
  items.some((item) => item.productId === productId);
