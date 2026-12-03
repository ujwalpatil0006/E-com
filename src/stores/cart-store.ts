import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  variantLabel: string;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((entry) => entry.variantId === item.variantId);

          if (existing) {
            return {
              items: state.items.map((entry) =>
                entry.variantId === item.variantId
                  ? {
                      ...entry,
                      quantity: Math.min(
                        entry.maxStock,
                        Math.max(1, entry.quantity + quantity),
                      ),
                    }
                  : entry,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(item.maxStock, Math.max(1, quantity)) },
            ],
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({ items: state.items.filter((item) => item.variantId !== variantId) })),
      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.variantId === variantId
              ? { ...item, quantity: Math.min(item.maxStock, Math.max(1, quantity)) }
              : item,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "velora-cart", version: 1 },
  ),
);

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0);

export const cartCount = (items: CartItem[]) =>
  items.reduce((total, item) => total + item.quantity, 0);
