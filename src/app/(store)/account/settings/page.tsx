import type { Metadata } from "next";

import { SettingsForm } from "@/components/account/settings-form";
import { requireUser } from "@/lib/guards";
import { getAccountProfile, getAccountSecurity } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your VELORA profile and password.",
};

export default async function SettingsPage() {
  const user = await requireUser("/account/settings");
  const [profile, security] = await Promise.all([
    getAccountProfile(user.id),
    getAccountSecurity(user.id),
  ]);

  return (
    <SettingsForm
      name={profile?.name ?? ""}
      email={profile?.email ?? ""}
      phone={profile?.phone ?? ""}
      hasPassword={Boolean(security?.passwordHash)}
    />
  );
}
