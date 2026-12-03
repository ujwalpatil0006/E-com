"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  RotateCcw,
  Settings,
  Sparkles,
  Store,
} from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/loyalty", label: "Loyalty", icon: Sparkles },
  { href: "/account/returns", label: "Returns", icon: RotateCcw },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function AccountNav({ unreadCount }: { unreadCount: number }) {
  const pathname = usePathname();

  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {links.map((link) => {
        const active =
          link.href === "/account"
            ? pathname === "/account"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-ink",
            )}
          >
            <Icon className="size-4" />
            {link.label}
            {link.href === "/account/notifications" && unreadCount > 0 ? (
              <span className="ml-auto grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.55rem] font-semibold text-white">
                {unreadCount}
              </span>
            ) : null}
          </Link>
        );
      })}
      <Link
        href="/shop"
        className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground whitespace-nowrap transition-colors hover:bg-muted hover:text-ink lg:hidden"
      >
        <Store className="size-4" />
        Store
      </Link>
    </nav>
  );
}
