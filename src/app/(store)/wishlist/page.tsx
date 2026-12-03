import type { Metadata } from "next";

import { WishlistView } from "@/components/store/wishlist-view";
import { getTrendingProducts } from "@/server/repositories/catalog";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved VELORA pieces in one place.",
};

export default async function WishlistPage() {
  const recommendations = await getTrendingProducts(4);

  return <WishlistView recommendations={recommendations} />;
}
