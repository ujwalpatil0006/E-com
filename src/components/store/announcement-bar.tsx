"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { formatCurrency } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const messages = [
  {
    text: `Complimentary express shipping over ${formatCurrency(FREE_SHIPPING_THRESHOLD)}`,
    href: "/faq",
  },
  {
    text: "The private sale is open — selected pieces, quietly reduced",
    href: "/deals",
  },
] as const;

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Slim editorial ticker above the navigation. It collapses away as the page
 * scrolls so the sticky header reduces to the logo and links.
 */
export function AnnouncementBar({ collapsed }: { collapsed: boolean }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % messages.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const message = messages[index];

  return (
    <motion.div
      initial={false}
      animate={{ height: collapsed ? 0 : 36, opacity: collapsed ? 0 : 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, ease }}
      className="bg-ink text-ivory overflow-hidden"
      aria-hidden={collapsed}
    >
      <div className="relative flex h-9 items-center justify-center px-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={index}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease }}
            className="absolute inset-x-4 flex justify-center"
          >
            <Link
              href={message.href}
              tabIndex={collapsed ? -1 : 0}
              className={cn(
                "link-underline text-ivory/85 hover:text-ivory text-[0.58rem] tracking-[0.26em] whitespace-nowrap uppercase transition-colors",
              )}
            >
              {message.text}
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
