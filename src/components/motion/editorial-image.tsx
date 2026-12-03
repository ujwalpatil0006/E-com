"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { cn } from "@/lib/utils";

/**
 * Fashion photography is the product: images reveal by unmasking upward and
 * drift slightly against the scroll so sections feel cinematic, never jumpy.
 */
export function EditorialImage({
  src,
  alt,
  sizes = "100vw",
  priority = false,
  className,
  imageClassName,
  parallax = true,
  reveal = true,
  delay = 0,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  parallax?: boolean;
  reveal?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const animate = reveal && !reduceMotion;
  const drift = parallax && !reduceMotion;

  return (
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden bg-muted", className)}
      initial={animate ? { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.65 } : undefined}
      whileInView={animate ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : undefined}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.35, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="absolute inset-[-8%]"
        style={drift ? { y } : undefined}
        aria-hidden
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)]",
            imageClassName,
          )}
        />
      </motion.div>
    </motion.div>
  );
}
