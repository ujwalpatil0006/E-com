"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

type MobileNavProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: { name: string; slug: string }[];
  user?: { name?: string | null; role: "CUSTOMER" | "ADMIN" } | null;
};

const ease = [0.16, 1, 0.3, 1] as const;

export function MobileNav({ open, onOpenChange, categories, user }: MobileNavProps) {
  const reduceMotion = useReducedMotion();
  const close = () => onOpenChange(false);

  useEffect(() => {
    if (!open) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onOpenChange(false);
    }

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const primaryLinks = [
    { title: "New collection", href: "/shop?sort=newest" },
    ...siteConfig.nav.filter((item) => item.title !== "New In"),
  ];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-ivory text-ink"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.35, ease }}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <Link href="/" onClick={close} aria-label="VELORA home">
              <Logo />
            </Link>
            <button
              type="button"
              onClick={close}
              className="-mr-2 grid size-10 place-items-center"
              aria-label="Close menu"
            >
              <X className="size-5 stroke-[1.2]" />
            </button>
          </div>

          <div className="hairline mx-4 sm:mx-6" />

          <div className="flex-1 overflow-y-auto px-4 pt-8 pb-10 sm:px-6">
            <motion.nav
              aria-label="Mobile"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.055, delayChildren: 0.08 } },
              }}
            >
              {primaryLinks.map((item) => (
                <motion.div
                  key={item.title}
                  variants={{
                    hidden: { opacity: 0, y: 22 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={close}
                    className="group flex items-baseline justify-between border-b border-ink/10 py-3.5"
                  >
                    <span className="font-heading text-[2.1rem] leading-none tracking-[-0.01em]">
                      {item.title}
                    </span>
                    <span className="text-stone transition-transform duration-500 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </motion.div>
              ))}
            </motion.nav>

            <div className="mt-10">
              <p className="eyebrow text-stone">Shop by world</p>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/shop?category=${category.slug}`}
                    onClick={close}
                    className="link-underline w-fit text-[0.72rem] tracking-[0.18em] uppercase"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-ink/10 pt-6">
              {[
                { label: "The house", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "Journal", href: "/about#journal" },
                { label: "Wishlist", href: "/wishlist" },
                { label: "Track order", href: "/account/orders" },
                { label: "Flash edits", href: "/deals" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={close}
                  className="text-[0.72rem] tracking-[0.12em] text-stone uppercase transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="border-t border-ink/10 px-4 py-5 sm:px-6">
            {user ? (
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-stone">
                  Signed in as{" "}
                  <span className="font-medium text-ink">{user.name ?? "Member"}</span>
                </p>
                <Link
                  href={user.role === "ADMIN" ? "/admin" : "/account"}
                  onClick={close}
                  className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-[0.66rem] tracking-[0.2em] uppercase"
                >
                  {user.role === "ADMIN" ? "Admin" : "My account"}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={close}
                  className="grid h-11 place-items-center border border-ink px-4 text-[0.66rem] tracking-[0.2em] uppercase transition-colors hover:bg-ink hover:text-ivory"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={close}
                  className="grid h-11 place-items-center bg-ink px-4 text-[0.66rem] tracking-[0.2em] text-ivory uppercase transition-opacity hover:opacity-85"
                >
                  Join the house
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
