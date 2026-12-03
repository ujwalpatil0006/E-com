"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Route-level entrance. `template.tsx` remounts on navigation, so each page
 * fades up once — no exit animation to fight with Next's router.
 */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
