import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * The visitor's "reduce motion" setting, but false for the very first render. The server cannot
 * know the setting, so markup that depends on it must start out the same in both places.
 */
export function useReducedAfterMount(): boolean {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && Boolean(reduce);
}
