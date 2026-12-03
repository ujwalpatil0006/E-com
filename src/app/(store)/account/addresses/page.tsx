import type { Metadata } from "next";

import { AddressBook } from "@/components/account/address-book";
import { requireUser } from "@/lib/guards";
import { getAddresses } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Manage your VELORA delivery addresses.",
};

export default async function AccountAddressesPage() {
  const user = await requireUser("/account/addresses");
  const addresses = await getAddresses(user.id);

  return <AddressBook initialAddresses={addresses} />;
}
