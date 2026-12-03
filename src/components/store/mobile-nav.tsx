"use client";

import Link from "next/link";
import { ChevronRight, LayoutDashboard, LogIn, UserPlus } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";

type MobileNavProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: { name: string; slug: string }[];
  user?: { name?: string | null; role: "CUSTOMER" | "ADMIN" } | null;
};

export function MobileNav({ open, onOpenChange, categories, user }: MobileNavProps) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[86%] max-w-sm p-0">
        <SheetHeader className="border-b border-border px-5 py-5">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Browse VELORA</SheetDescription>
          <Logo markClassName="size-9" />
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <nav className="space-y-1">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                onClick={close}
                className="flex items-center justify-between rounded-lg px-2 py-3 font-heading text-lg font-medium text-ink transition-colors hover:bg-muted"
              >
                {item.title}
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </nav>

          <div className="my-5 h-px bg-border" />

          <p className="px-2 text-[0.68rem] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Shop by category
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                onClick={close}
                className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40"
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="my-5 h-px bg-border" />

          <div className="space-y-1">
            <Link
              href="/wishlist"
              onClick={close}
              className="flex items-center rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-muted"
            >
              Wishlist
            </Link>
            <Link
              href="/account/orders"
              onClick={close}
              className="flex items-center rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-muted"
            >
              Track order
            </Link>
            <Link
              href="/deals"
              onClick={close}
              className="flex items-center rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-muted"
            >
              Flash deals
            </Link>
          </div>
        </div>

        <div className="border-t border-border p-5">
          {user ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Signed in as <span className="font-medium text-ink">{user.name ?? "Member"}</span>
              </p>
              <Button
                className="h-10 w-full"
                variant="outline"
                render={
                  <Link href={user.role === "ADMIN" ? "/admin" : "/account"}>
                    <LayoutDashboard className="size-4" />
                    {user.role === "ADMIN" ? "Admin dashboard" : "My account"}
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-10"
                render={
                  <Link href="/login">
                    <LogIn className="size-4" />
                    Sign in
                  </Link>
                }
              />
              <Button
                className="h-10"
                render={
                  <Link href="/register">
                    <UserPlus className="size-4" />
                    Join
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
