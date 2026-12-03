import { beforeEach, describe, expect, it } from "vitest";

import { cartCount, cartSubtotal, useCartStore, type CartItem } from "@/stores/cart-store";

const baseItem: Omit<CartItem, "quantity"> = {
  productId: "product-1",
  variantId: "variant-1",
  slug: "aether-hoodie",
  name: "Aether Hoodie",
  brand: "Aether",
  image: "/hoodie.jpg",
  variantLabel: "Ink / M",
  price: 349_900,
  compareAtPrice: 499_900,
  maxStock: 5,
};

describe("cart store", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it("adds a new item", () => {
    useCartStore.getState().addItem(baseItem);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(1);
  });

  it("merges quantities for the same variant", () => {
    useCartStore.getState().addItem(baseItem);
    useCartStore.getState().addItem(baseItem, 2);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);
  });

  it("clamps quantities to available stock", () => {
    useCartStore.getState().addItem(baseItem, 99);
    expect(useCartStore.getState().items[0]?.quantity).toBe(5);

    useCartStore.getState().setQuantity(baseItem.variantId, 0);
    expect(useCartStore.getState().items[0]?.quantity).toBe(1);
  });

  it("removes and clears items", () => {
    useCartStore.getState().addItem(baseItem);
    useCartStore.getState().removeItem("missing");
    expect(useCartStore.getState().items).toHaveLength(1);

    useCartStore.getState().removeItem(baseItem.variantId);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().addItem(baseItem);
    useCartStore.getState().clear();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("computes subtotal and count", () => {
    useCartStore.getState().addItem(baseItem, 2);
    useCartStore.getState().addItem({ ...baseItem, variantId: "variant-2", price: 100_000 });
    const items = useCartStore.getState().items;

    expect(cartSubtotal(items)).toBe(349_900 * 2 + 100_000);
    expect(cartCount(items)).toBe(3);
  });
});
