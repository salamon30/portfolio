"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades the page in when you move between pages inside the site.
 * The first page you land on is NOT faded: the server HTML is shown as-is,
 * so phones paint the content immediately instead of waiting for JavaScript.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const firstPath = useRef(pathname);
  const navigated = useRef(false);

  useEffect(() => {
    if (pathname !== firstPath.current) navigated.current = true;
  }, [pathname]);

  // Same element with or without reduced motion: the server cannot know the setting, and a
  // different tree in the browser would make React throw the server HTML away.
  const animateIn = !reduce && (navigated.current || pathname !== firstPath.current);

  return (
    <motion.div
      key={pathname}
      initial={animateIn ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
