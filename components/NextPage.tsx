"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n";

const ORDER = [
  { href: "/", key: "home" },
  { href: "/journey", key: "journey" },
  { href: "/projects", key: "projects" },
  { href: "/travel", key: "travel" },
  { href: "/think", key: "think" },
  { href: "/now", key: "now" },
  { href: "/contact", key: "contact" },
] as const;

const COPY = {
  en: { next: "Next", hint: "Keep scrolling" },
  tr: { next: "Sıradaki", hint: "Kaydırmaya devam et" },
  de: { next: "Weiter", hint: "Weiter scrollen" },
};

const WHEEL_PX = 320; // extra scrolling past the end that opens the next page
const TOUCH_PX = 110;
const PAUSE_MS = 150; // a pause this long ends one scroll gesture
const FORGET_MS = 700;

/** Holds the page still until the wheel gesture is over, so the next page opens at its top. */
function holdUntilWheelStops() {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth; // keep the layout still where scrollbars take space
  root.style.overflow = "hidden";
  if (gap > 0) root.style.paddingRight = `${gap}px`;
  const release = () => {
    clearTimeout(quiet);
    clearTimeout(limit);
    window.removeEventListener("wheel", again);
    root.style.overflow = "";
    root.style.paddingRight = "";
  };
  const again = () => {
    clearTimeout(quiet);
    quiet = setTimeout(release, PAUSE_MS);
  };
  let quiet = setTimeout(release, 400);
  const limit = setTimeout(release, 2000);
  window.addEventListener("wheel", again, { passive: true });
}

/**
 * The end of each main page leads to the next one (Home → Journey → Projects → ...): scroll on past
 * the end, or use the link. Only a new scroll that starts at the very end counts, so a trackpad's
 * leftover momentum never skips a page by itself.
 */
export default function NextPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale } = useT();
  const bar = useRef<HTMLSpanElement>(null);
  const i = ORDER.findIndex((p) => p.href === pathname);
  const next = i >= 0 ? ORDER[i + 1] : undefined;
  const href = next?.href;

  useEffect(() => {
    if (!href) return;
    router.prefetch(href);
    const main = document.querySelector("main");
    let pulled = 0;
    let armed = false;
    let gone = false;
    let lastWheel = performance.now();
    let touchFrom: number | null = null;
    let forget: ReturnType<typeof setTimeout> | undefined;

    const atEnd = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const show = (p: number) => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, p)})`;
    };
    const reset = () => { pulled = 0; show(0); };
    const go = () => {
      if (gone) return;
      gone = true;
      router.push(href);
    };

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const fresh = now - lastWheel > PAUSE_MS;
      lastWheel = now;
      // the search and assistant panels sit outside <main>; ctrl + wheel is zoom
      if (e.ctrlKey || e.defaultPrevented || !main?.contains(e.target as Node)) return;
      if (e.deltaY <= 0 || !atEnd()) { armed = false; reset(); return; }
      if (fresh) armed = true;
      if (!armed) return;
      pulled += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      show(pulled / WHEEL_PX);
      clearTimeout(forget);
      if (pulled >= WHEEL_PX) {
        if (!gone) holdUntilWheelStops();
        go();
      }
      else forget = setTimeout(reset, FORGET_MS);
    };
    const onStart = (e: TouchEvent) => {
      touchFrom = e.touches.length === 1 && atEnd() && main?.contains(e.target as Node) ? e.touches[0].clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      if (touchFrom === null) return;
      if (e.touches.length !== 1) { touchFrom = null; reset(); return; }
      pulled = Math.max(0, touchFrom - e.touches[0].clientY);
      show(pulled / TOUCH_PX);
    };
    const onEnd = () => {
      if (touchFrom !== null && pulled >= TOUCH_PX) go();
      else reset();
      touchFrom = null;
    };
    const onCancel = () => { touchFrom = null; reset(); };

    const opts = { passive: true } as const;
    window.addEventListener("wheel", onWheel, opts);
    window.addEventListener("touchstart", onStart, opts);
    window.addEventListener("touchmove", onMove, opts);
    window.addEventListener("touchend", onEnd, opts);
    window.addEventListener("touchcancel", onCancel, opts);
    reset();
    return () => {
      clearTimeout(forget);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onCancel);
    };
  }, [href, router]);

  if (!next) return null;
  const c = COPY[locale] ?? COPY.en;

  return (
    <nav aria-label={c.next} className="border-t border-default">
      <Link href={next.href} className="group container-page flex flex-col items-center pb-24 pt-12 text-center md:pb-16">
        <span className="text-sm text-muted">{c.next}</span>
        <span className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{t.nav[next.key]}</span>
        <span aria-hidden className="mt-5 block h-0.5 w-40 overflow-hidden rounded-full bg-[var(--border)]">
          <span ref={bar} className="block h-full origin-left bg-[var(--fg)] transition-transform duration-150" style={{ transform: "scaleX(0)" }} />
        </span>
        <span className="mt-3 text-xs text-muted">{c.hint} ↓</span>
      </Link>
    </nav>
  );
}
