import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireUser(callbackUrl = "/account") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");

  if (user.role !== "ADMIN") {
    redirect("/account");
  }

  return user;
}
