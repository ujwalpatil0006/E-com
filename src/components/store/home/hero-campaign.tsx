"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { Magnetic } from "@/components/motion/magnetic";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

export function HeroCampaign({
  image,
  insetImage,
  season = "Autumn — Winter 2026",
  title = "The art of being different",
  subtitle,
  primary,
  secondary,
}: {
  image: string;
  insetImage?: string;
  season?: string;
  title?: string;
  subtitle?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const titleLines = title.split(" ");

  return (
    <section
      ref={ref}
      className="relative -mt-16 h-[100svh] min-h-[600px] w-full overflow-hidden bg-ink text-ivory lg:-mt-20"
    >
      <motion.div
        className="absolute inset-0 scale-[1.06]"
        style={reduceMotion ? undefined : { y: imageY }}
      >
        <Image
          src={image}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-ink/35" />
      </motion.div>

      <motion.div
        className="relative mx-auto flex h-full max-w-[100rem] flex-col justify-between px-5 pt-28 pb-10 sm:px-8 lg:px-12 lg:pt-32 lg:pb-14"
        style={reduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <motion.p
          initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease }}
          className="eyebrow-lg text-ivory/80"
        >
          {season}
        </motion.p>

        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="display-xl overflow-hidden">
              {titleLines.map((word, index) => (
                <span key={`${word}-${index}`} className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={reduceMotion ? undefined : { y: "108%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.25, delay: 0.25 + index * 0.09, ease }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            {subtitle ? (
              <motion.p
                initial={reduceMotion ? undefined : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.9, ease }}
                className="mt-6 max-w-md text-sm leading-relaxed text-ivory/75 sm:text-[0.95rem]"
              >
                {subtitle}
              </motion.p>
            ) : null}

            <motion.div
              initial={reduceMotion ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.05, ease }}
              className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
            >
              <Magnetic>
                <Link
                  href={primary.href}
                  className="inline-flex h-12 items-center justify-center bg-ivory px-9 text-[0.66rem] tracking-[0.24em] text-ink uppercase transition-colors hover:bg-sand"
                >
                  {primary.label}
                </Link>
              </Magnetic>
              {secondary ? (
                <Link
                  href={secondary.href}
                  className="link-underline text-[0.66rem] tracking-[0.24em] uppercase"
                >
                  {secondary.label}
                </Link>
              ) : null}
            </motion.div>
          </div>

          {insetImage ? (
            <motion.div
              initial={reduceMotion ? undefined : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.6, delay: 0.7, ease }}
              className={cn(
                "relative hidden aspect-[3/4] w-[190px] shrink-0 overflow-hidden border border-ivory/25 lg:block",
              )}
            >
              <Image
                src={insetImage}
                alt=""
                fill
                sizes="190px"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 text-[0.58rem] tracking-[0.2em] text-ivory uppercase">
                Campaign 01
              </span>
            </motion.div>
          ) : null}
        </div>
      </motion.div>

      <div className="pointer-events-none absolute right-5 bottom-6 hidden flex-col items-center gap-2 text-[0.55rem] tracking-[0.24em] text-ivory/60 uppercase sm:flex lg:right-8">
        <span className="[writing-mode:vertical-rl]">Scroll</span>
        <span className="h-10 w-px bg-ivory/40" />
      </div>
    </section>
  );
}
