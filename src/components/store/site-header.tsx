"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";

import { AccountMenu } from "@/components/store/account-menu";
import { MobileNav } from "@/components/store/mobile-nav";
import { SearchDialog } from "@/components/store/search-dialog";
import { Logo } from "@/components/shared/logo";
import { useCartStore, cartCount } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

type HeaderUser = {
  name?: string | null;
  email?: string | null;
  role: "CUSTOMER" | "ADMIN";
  loyaltyTier: "SILVER" | "GOLD" | "PLATINUM";
};

export function SiteHeader({
  user,
  categories,
}: {
  user?: HeaderUser | null;
  categories: { name: string; slug: string }[];
}) {
  const hydrated = useHydrated();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const cartQuantity = cartCount(cartItems);

  const nav = [
    { title: "New In", href: "/shop?sort=newest" },
    ...categories.slice(0, 5).map((category) => ({
      title: category.name,
      href: `/shop?category=${category.slug}`,
    })),
    { title: "Deals", href: "/deals" },
  ];

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <>
      <div className="relative z-50 bg-ink text-white">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-center gap-6 px-4 text-[0.68rem] tracking-[0.02em] sm:justify-between sm:px-6 lg:px-10">
          <p className="hidden items-center gap-2 sm:flex">
            <span className="size-1 rounded-full bg-cyan-brand" />
            Free express shipping over ₹999
          </p>
          <Link
            href="/deals"
            className="group inline-flex items-center gap-1.5 font-medium text-white/85 transition-colors hover:text-white"
          >
            Midnight Drop — extra 20% off
            <span className="text-cyan-brand transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
          <p className="hidden items-center gap-2 sm:flex">
            Easy 7-day returns
            <span className="size-1 rounded-full bg-cyan-brand" />
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-6 lg:px-10">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-muted lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="shrink-0" aria-label="VELORA home">
            <Logo markClassName="size-8 lg:size-9" className="[&_span]:text-lg lg:[&_span]:text-xl" />
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-full px-3 py-2 text-[0.82rem] font-medium text-ink/75 transition-colors hover:bg-muted hover:text-ink xl:px-3.5"
              >
                {item.title}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-full border border-border bg-white/70 px-3.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-ink md:flex xl:w-56"
            >
              <Search className="size-4" />
              <span className="flex-1 text-left">Search products</span>
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.6rem]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-muted md:hidden"
              aria-label="Search"
            >
              <Search className="size-5" />
            </button>

            <Link
              href="/wishlist"
              className="relative hidden size-9 place-items-center rounded-full text-ink transition-colors hover:bg-muted sm:grid"
              aria-label="Wishlist"
            >
              <Heart className="size-5" />
              {hydrated && wishlistItems.length > 0 ? (
                <span className="absolute top-1 right-0.5 grid size-4 place-items-center rounded-full bg-primary text-[0.58rem] font-semibold text-white">
                  {wishlistItems.length > 9 ? "9+" : wishlistItems.length}
                </span>
              ) : null}
            </Link>

            <Link
              href="/cart"
              className={cn(
                "relative grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-muted",
              )}
              aria-label="Cart"
            >
              <ShoppingBag className="size-5" />
              {hydrated && cartQuantity > 0 ? (
                <span className="absolute top-1 right-0.5 grid size-4 place-items-center rounded-full bg-ink text-[0.58rem] font-semibold text-white">
                  {cartQuantity > 9 ? "9+" : cartQuantity}
                </span>
              ) : null}
            </Link>

            {user ? (
              <div className="ml-1">
                <AccountMenu user={user} />
              </div>
            ) : (
              <Link
                href="/login"
                className="ml-1 hidden h-9 items-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-white transition-colors hover:bg-ink/90 sm:inline-flex"
              >
                <UserRound className="size-4" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileNav
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        categories={categories}
        user={user ? { name: user.name, role: user.role } : null}
      />
    </>
  );
}
