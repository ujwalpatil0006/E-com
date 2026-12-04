"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { Magnetic } from "@/components/motion/magnetic";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The opening spread. Type is set like a magazine cover — two oversized lines,
 * an italic turn on the second — and the campaign photography drifts and
 * settles behind it. Quick category links close the frame so the first screen
 * is browsable without scrolling.
 */
export function HeroCampaign({
  image,
  headline = ["The art of", "being different"],
  kicker = "01 — The new collection",
  subtitle,
  primary,
  secondary,
  quickLinks = [],
}: {
  image: string;
  headline?: string[];
  kicker?: string;
  subtitle?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  quickLinks?: { label: string; href: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "34%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      ref={ref}
      className="bg-ink text-ivory relative -mt-16 h-[calc(100svh-2.25rem)] min-h-[600px] w-full overflow-hidden lg:-mt-20"
    >
      <motion.div
        className="absolute inset-0"
        style={reduceMotion ? undefined : { y: imageY }}
      >
        <motion.div
          className="absolute inset-0"
          initial={reduceMotion ? false : { scale: 1.12 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 2.6, ease }}
        >
          <Image
            src={image}
            alt={headline.join(" ")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[38%_30%] sm:object-[54%_38%]"
          />
        </motion.div>
        <div className="from-ink/92 via-ink/20 to-ink/35 absolute inset-0 bg-gradient-to-t" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_0%_100%,rgba(17,17,17,0.62)_0%,rgba(17,17,17,0.24)_42%,transparent_68%)]" />
      </motion.div>

      <motion.div
        className="relative mx-auto flex h-full max-w-[100rem] flex-col justify-between px-5 pt-24 pb-7 sm:px-8 lg:px-12 lg:pt-28 lg:pb-10"
        style={reduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.1, ease }}
          className="text-ivory/85 flex items-center justify-between gap-6 text-[0.56rem] tracking-[0.28em] uppercase"
        >
          <span className="flex items-center gap-3">
            <span aria-hidden className="bg-clay size-1.5" />
            {kicker}
          </span>
          <span className="hidden sm:block">Cut for movement · Finished by hand</span>
        </motion.div>

        <div>
          <h1 className="display-hero [text-shadow:0_2px_60px_rgba(17,17,17,0.28)]">
            {headline.map((line, index) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className={cn("block", index === headline.length - 1 && "italic")}
                  initial={reduceMotion ? undefined : { y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.4, delay: 0.25 + index * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={reduceMotion ? undefined : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 1, ease }}
            className="mt-8 grid gap-7 sm:mt-10 lg:mt-12 lg:grid-cols-[minmax(0,26rem)_auto] lg:items-end lg:justify-between lg:gap-16"
          >
            {subtitle ? (
              <p className="text-ivory/75 max-w-md text-[0.82rem] leading-relaxed sm:text-sm">
                {subtitle}
              </p>
            ) : null}

            <div className="flex flex-col items-start gap-4 lg:items-end">
              <Magnetic>
                <Link
                  href={primary.href}
                  className="bg-ivory text-ink hover:bg-sand inline-flex h-12 items-center justify-center px-8 text-[0.64rem] tracking-[0.24em] uppercase transition-colors"
                >
                  {primary.label}
                </Link>
              </Magnetic>
              {secondary ? (
                <Link
                  href={secondary.href}
                  className="link-underline text-ivory/85 hover:text-ivory text-[0.6rem] tracking-[0.24em] uppercase transition-colors"
                >
                  {secondary.label}
                </Link>
              ) : null}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.35, ease }}
          className="border-ivory/20 mt-8 flex items-end justify-between gap-6 border-t pt-4 lg:mt-0"
        >
          {quickLinks.length ? (
                        <nav
              aria-label="Shop by category"
              className="grid grid-cols-2 gap-x-6 gap-y-2.5 pr-16 sm:flex sm:flex-wrap sm:pr-0"
            >
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group text-ivory/75 hover:text-ivory inline-flex items-center gap-1.5 text-[0.58rem] tracking-[0.24em] uppercase transition-colors"
                >
                  {link.label}
                  <span
                    aria-hidden
                    className="transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              ))}
            </nav>
          ) : (
            <span />
          )}

          <span className="text-ivory/50 hidden items-center gap-3 text-[0.54rem] tracking-[0.26em] uppercase lg:flex">
            Scroll
            <span
              aria-hidden
              className="from-ivory/60 to-ivory/0 h-8 w-px bg-gradient-to-b"
            />
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
