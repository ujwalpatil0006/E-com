import type { Metadata } from "next";

import { CartView } from "@/components/store/cart-view";
import { getTrendingProducts } from "@/server/repositories/catalog";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your VELORA bag and check out securely.",
};

export default async function CartPage() {
  const recommendations = await getTrendingProducts(4);

  return <CartView recommendations={recommendations} />;
}
