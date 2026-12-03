import type { Metadata } from "next";

import { NotificationsList } from "@/components/account/notifications-list";
import { requireUser } from "@/lib/guards";
import { getNotifications } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Your VELORA updates.",
};

export default async function NotificationsPage() {
  const user = await requireUser("/account/notifications");
  const notifications = await getNotifications(user.id, 50);

  return <NotificationsList initial={notifications} />;
}
