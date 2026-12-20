"use client";

import { useEffect, useRef } from "react";

/**
 * A silent loop that only loads and plays while it is on screen (or while `play` is true, for hover
 * previews). With "reduce motion" on, the still picture stays.
 */
export function LoopVideo({ src, poster, className, play }: { src: string; poster?: string; className?: string; play?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const set = (on: boolean) => { if (on) v.play().catch(() => {}); else v.pause(); };
    if (play !== undefined) { set(play); return; }
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [play]);

  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className={className} />;
}
