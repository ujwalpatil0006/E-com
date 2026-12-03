import type { Metadata } from "next";

import { CheckoutForm } from "@/components/store/checkout-form";
import { requireUser } from "@/lib/guards";
import { getAddresses } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your VELORA order securely.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string }>;
}) {
  const user = await requireUser("/checkout");
  const [addresses, params] = await Promise.all([getAddresses(user.id), searchParams]);

  return (
    <CheckoutForm
      addresses={addresses}
      customerName={user.name ?? ""}
      customerEmail={user.email ?? ""}
      initialCoupon={params.coupon}
    />
  );
}
