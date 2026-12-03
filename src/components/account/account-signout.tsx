"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function AccountSignOut() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
    >
      <LogOut className="size-4" />
      Sign out
    </button>
  );
}
