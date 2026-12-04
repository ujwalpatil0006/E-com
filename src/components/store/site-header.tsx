"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";

import { AccountMenu } from "@/components/store/account-menu";
import { AnnouncementBar } from "@/components/store/announcement-bar";
import { MobileNav } from "@/components/store/mobile-nav";
import { SearchDialog } from "@/components/store/search-dialog";
import { Logo } from "@/components/shared/logo";
import { useCartStore, cartCount } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

type HeaderUser = {
  name?: string | null;
  email?: string | null;
  role: "CUSTOMER" | "ADMIN";
  loyaltyTier: "SILVER" | "GOLD" | "PLATINUM";
};

type HeaderCategory = {
  name: string;
  slug: string;
  image: string | null;
  description?: string | null;
};

type NavItem = {
  title: string;
  href: string;
  menu?: string;
};

const ease = [0.16, 1, 0.3, 1] as const;

export function SiteHeader({
  user,
  categories,
}: {
  user?: HeaderUser | null;
  categories: HeaderCategory[];
}) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const cartItems = useCartStore((state) => state.items);
  const openCart = useUIStore((state) => state.openCart);
  const wishlistItems = useWishlistStore((state) => state.items);
  const cartQuantity = cartCount(cartItems);

  const isHome = pathname === "/";
  const overHero = isHome && !scrolled;

  const bySlug = new Map(categories.map((category) => [category.slug, category]));

  const nav: NavItem[] = [
    { title: "New Arrivals", href: "/shop?sort=newest" },
    { title: "Women", href: "/shop?category=women", menu: "women" },
    { title: "Men", href: "/shop?category=men", menu: "men" },
    { title: "Accessories", href: "/shop?category=accessories", menu: "accessories" },
    { title: "Collections", href: "/shop", menu: "collections" },
    { title: "Sale", href: "/deals" },
  ];

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setOpenMenu(null);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const activeMenu = openMenu ? buildMenu(openMenu, bySlug, categories) : null;

  return (
    <>
      <div className="sticky top-0 z-50">
        <AnnouncementBar collapsed={scrolled} />
        <header
          onMouseLeave={() => setOpenMenu(null)}
          className={cn(
            "relative transition-[background-color,color,border-color] duration-500",
            overHero
              ? "text-ivory border-b border-transparent bg-transparent"
              : "border-ink/10 bg-ivory/92 text-ink border-b backdrop-blur-md",
          )}
        >
          <div className="mx-auto flex h-16 max-w-[100rem] items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-8">
            <div className="flex flex-1 items-center gap-5 lg:flex-none">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="-ml-2 grid size-10 place-items-center transition-opacity hover:opacity-60 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-[1.15rem] stroke-[1.3]" />
              </button>

              {/* The wordmark moves to the left edge on desktop, leaving the centre to the navigation. */}
              <Link
                href="/"
                aria-label="VELORA home"
                className="hidden shrink-0 transition-opacity hover:opacity-70 lg:block"
              >
                <Logo className="[&>span]:text-[1.15rem] [&>span]:tracking-[0.4em]" />
              </Link>
            </div>

            <Link
              href="/"
              aria-label="VELORA home"
              className="shrink-0 transition-opacity hover:opacity-70 lg:hidden"
            >
              <Logo className="[&>span]:text-[1.1rem]" />
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center justify-center gap-5 lg:flex xl:gap-8"
            >
              {nav.map((item) => (
                <div
                  key={item.title}
                  onMouseEnter={() => setOpenMenu(item.menu ?? null)}
                  className="relative"
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpenMenu(null)}
                    onFocus={() => setOpenMenu(item.menu ?? null)}
                    aria-current={
                      item.menu && openMenu === item.menu ? "true" : undefined
                    }
                    className="group/link block py-2 whitespace-nowrap uppercase"
                  >
                    <span className="relative block overflow-hidden text-[0.68rem] leading-none font-medium tracking-[0.2em]">
                      <span className="block transition-transform duration-[0.55s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/link:-translate-y-full group-focus-visible/link:-translate-y-full">
                        {item.title}
                      </span>
                      <span
                        aria-hidden
                        className="text-clay absolute inset-0 block translate-y-full transition-transform duration-[0.55s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0"
                      >
                        {item.title}
                      </span>
                    </span>
                  </Link>
                </div>
              ))}
            </nav>

            <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1 lg:flex-none">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="grid size-10 place-items-center transition-opacity hover:opacity-60"
              >
                <Search className="size-[1.05rem] stroke-[1.3]" />
              </button>

              <Link
                href="/wishlist"
                aria-label={
                  hydrated && wishlistItems.length
                    ? `Wishlist, ${wishlistItems.length} pieces`
                    : "Wishlist"
                }
                className="relative hidden size-10 place-items-center transition-opacity hover:opacity-60 sm:grid"
              >
                <Heart className="size-[1.05rem] stroke-[1.3]" />
                {hydrated && wishlistItems.length > 0 ? (
                  <span className="absolute top-0.5 right-1 text-[0.52rem] leading-none tracking-normal tabular-nums">
                    {wishlistItems.length > 9 ? "9+" : wishlistItems.length}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={openCart}
                aria-label={
                  hydrated && cartQuantity
                    ? `Open bag, ${cartQuantity} items`
                    : "Open shopping bag"
                }
                aria-haspopup="dialog"
                className="relative grid size-10 place-items-center transition-opacity hover:opacity-60"
              >
                <ShoppingBag className="size-[1.05rem] stroke-[1.3]" />
                {hydrated && cartQuantity > 0 ? (
                  <span className="absolute top-0.5 right-1 text-[0.52rem] leading-none tracking-normal tabular-nums">
                    {cartQuantity > 9 ? "9+" : cartQuantity}
                  </span>
                ) : null}
              </button>

              {user ? (
                <div className="hidden sm:block">
                  <AccountMenu user={user} />
                </div>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="hidden size-10 place-items-center transition-opacity hover:opacity-60 sm:grid"
                >
                  <UserRound className="size-[1.05rem] stroke-[1.3]" />
                </Link>
              )}
            </div>
          </div>

          <AnimatePresence>
            {activeMenu ? (
              <motion.div
                key={activeMenu.key}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4, ease }}
                className="border-ink/10 bg-ivory text-ink absolute inset-x-0 top-full hidden border-t shadow-[0_40px_60px_-40px_rgba(23,19,16,0.35)] lg:block"
              >
                <MegaMenu menu={activeMenu} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>
      </div>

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

type MenuData =
  | {
      key: string;
      kind: "category";
      title: string;
      slug: string;
      image: string | null;
      description: string;
      links: { label: string; href: string }[];
      related: { name: string; slug: string; image: string | null }[];
    }
  | {
      key: string;
      kind: "collections";
      title: string;
      categories: { name: string; slug: string; image: string | null }[];
    };

function buildMenu(
  key: string,
  bySlug: Map<string, HeaderCategory>,
  categories: HeaderCategory[],
): MenuData | null {
  if (key === "collections") {
    return {
      key,
      kind: "collections",
      title: "The collections",
      categories: categories.map((category) => ({
        name: category.name,
        slug: category.slug,
        image: category.image,
      })),
    };
  }

  const category = bySlug.get(key);
  if (!category) return null;

  const related = categories
    .filter((entry) => entry.slug !== category.slug)
    .slice(0, 3)
    .map((entry) => ({ name: entry.name, slug: entry.slug, image: entry.image }));

  return {
    key,
    kind: "category",
    title: category.name,
    slug: category.slug,
    image: category.image,
    description:
      category.description ??
      `The ${category.name.toLowerCase()} edit, styled by the house.`,
    links: [
      {
        label: `All ${category.name.toLowerCase()}`,
        href: `/shop?category=${category.slug}`,
      },
      {
        label: "New arrivals",
        href: `/shop?category=${category.slug}&sort=newest`,
      },
      { label: "Best sellers", href: `/shop?category=${category.slug}&sort=popular` },
      { label: "Under ₹5,000", href: `/shop?category=${category.slug}&maxPrice=5000` },
    ],
    related,
  };
}

function MegaMenu({ menu }: { menu: MenuData }) {
  if (menu.kind === "collections") {
    return (
      <div className="mx-auto max-w-[100rem] px-8 py-10">
        <p className="eyebrow text-stone">Explore by world</p>
        <div className="mt-6 grid grid-cols-6 gap-4">
          {menu.categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="group block"
            >
              <div className="bg-muted relative aspect-[4/5] overflow-hidden">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="16vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                ) : null}
              </div>
              <span className="mt-3 flex items-center justify-between text-[0.66rem] tracking-[0.2em] uppercase">
                {category.name}
                <span className="text-stone transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[100rem] grid-cols-[320px_1fr_260px] gap-14 px-8 py-10">
      <Link
        href={`/shop?category=${menu.slug}`}
        className="group bg-muted relative block aspect-[4/5] overflow-hidden"
      >
        {menu.image ? (
          <Image
            src={menu.image}
            alt={menu.title}
            fill
            sizes="320px"
            className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        ) : null}
        <span className="text-ivory absolute bottom-4 left-4 text-[0.6rem] tracking-[0.24em] uppercase">
          The {menu.title} campaign
        </span>
      </Link>

      <div>
        <h3 className="font-heading text-[2.6rem] leading-none">{menu.title}</h3>
        <p className="text-stone mt-3 max-w-sm text-sm leading-relaxed">
          {menu.description}
        </p>
        <ul className="mt-8 space-y-3">
          {menu.links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="link-underline text-[0.7rem] tracking-[0.2em] uppercase"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-ink/10 border-l pl-10">
        <p className="eyebrow text-stone">Also discover</p>
        <ul className="mt-5 space-y-4">
          {menu.related.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/shop?category=${item.slug}`}
                className="group flex items-center gap-3"
              >
                <span className="bg-muted relative size-12 shrink-0 overflow-hidden">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : null}
                </span>
                <span className="link-underline text-[0.68rem] tracking-[0.18em] uppercase">
                  {item.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/shop"
          className="mt-8 inline-flex items-center gap-2 text-[0.66rem] tracking-[0.2em] uppercase"
        >
          View everything
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
