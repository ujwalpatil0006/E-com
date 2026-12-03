"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Scale,
  Sparkles,
  UserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";

type AccountMenuUser = {
  name?: string | null;
  email?: string | null;
  role: "CUSTOMER" | "ADMIN";
  loyaltyTier: "SILVER" | "GOLD" | "PLATINUM";
};

const tierLabel: Record<AccountMenuUser["loyaltyTier"], string> = {
  SILVER: "Silver member",
  GOLD: "Gold member",
  PLATINUM: "Platinum member",
};

export function AccountMenu({ user }: { user: AccountMenuUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const initials = (user.name ?? "V")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex size-10 items-center justify-center gap-1 transition-opacity hover:opacity-60",
          open && "opacity-60",
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <span className="grid size-7 place-items-center rounded-full border border-current text-[0.6rem] tracking-[0.06em]">
          {initials}
        </span>
        <ChevronDown
          className={cn("size-3 transition-transform", open && "rotate-180")}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-sm border border-border bg-card shadow-xl shadow-ink/5"
        >
          <div className="border-b border-border bg-muted/30 px-4 py-3.5">
            <p className="truncate text-sm text-ink">{user.name ?? "VELORA member"}</p>
            <p className="truncate text-xs text-stone">{user.email}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[0.55rem] tracking-[0.2em] text-stone uppercase">
              <Sparkles className="size-3 stroke-[1.4]" />
              {tierLabel[user.loyaltyTier]}
            </p>
          </div>

          <div className="p-1.5">
            <MenuLink href="/account" icon={UserRound} label="My account" onSelect={() => setOpen(false)} />
            <MenuLink
              href="/account/orders"
              icon={Package}
              label="Orders & tracking"
              onSelect={() => setOpen(false)}
            />
            <MenuLink href="/wishlist" icon={Heart} label="Wishlist" onSelect={() => setOpen(false)} />
            <MenuLink href="/compare" icon={Scale} label="Compare" onSelect={() => setOpen(false)} />
            <MenuLink
              href="/account/rewards"
              icon={Sparkles}
              label="Rewards"
              onSelect={() => setOpen(false)}
            />
            {user.role === "ADMIN" ? (
              <>
                <div className="my-1 h-px bg-border" />
                <MenuLink
                  href="/admin"
                  icon={LayoutDashboard}
                  label="Admin dashboard"
                  onSelect={() => setOpen(false)}
                />
              </>
            ) : null}
          </div>

          <div className="border-t border-border p-1.5">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
  onSelect,
}: {
  href: string;
  icon: typeof UserRound;
  label: string;
  onSelect: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onSelect}
      className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-ink transition-colors hover:bg-muted"
      role="menuitem"
    >
      <Icon className="size-4 text-muted-foreground" />
      {label}
    </Link>
  );
}
