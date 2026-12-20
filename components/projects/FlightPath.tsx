"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import type { Locale } from "@/lib/i18n";
import { PLACES } from "@/lib/travelGeo";

/**
 * A plane that flies down the page as you scroll. It uses the empty margins beside the
 * content, crosses in the gaps between blocks marked [data-leg], and calls at places from
 * the travel page, oldest trip first. Decoration only: hidden from screen readers, and not
 * drawn below 1280 px, where there are no margins.
 */
const STOPS = ["turkey", "italy", "netherlands", "spain", "france", "austria", "greece", "sweden", "switzerland", "germany", "portugal", "south-korea", "japan"];
const CITY: Partial<Record<string, Partial<Record<Locale, string>>>> = {
  turkey: { tr: "İstanbul" },
  italy: { tr: "Roma", de: "Rom" },
  spain: { tr: "Barselona" },
  austria: { tr: "Viyana", de: "Wien" },
  greece: { tr: "Atina", de: "Athen" },
  sweden: { tr: "Stokholm" },
  switzerland: { tr: "Zürih", de: "Zürich" },
  germany: { tr: "Münih", de: "München" },
  portugal: { tr: "Lizbon", de: "Lissabon" },
  "south-korea": { tr: "Seul" },
  japan: { de: "Tokio" },
};

type Geo = { w: number; h: number; d: string; stops: { x: number; y: number; slug: string }[] };
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function FlightPath({ locale, layoutKey, children }: { locale: Locale; layoutKey: string; children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const flown = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const stopEls = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<Geo | null>(null);
  const reduce = useReducedMotion();

  // Route from the real position of the blocks; redrawn when the layout changes
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const build = () => {
      const box = el.getBoundingClientRect();
      const w = box.width;
      if (window.innerWidth < 1280) return setGeo(null);
      const legs = Array.from(el.querySelectorAll<HTMLElement>("[data-leg]"), (l) => {
        // offset-based, so entrance animations do not shift the route
        let top = 0;
        for (let n: HTMLElement | null = l; n && n !== el; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
        return { top, bottom: top + l.offsetHeight, left: (w - l.offsetWidth) / 2 };
      });
      if (!legs.length) return setGeo(null);
      const margin = legs[0].left / 2;
      const side = (i: number) => (i % 2 ? margin : w - margin);

      let x = w * 0.6, y = 150;
      let d = `M${x} ${y}`;
      const stops: Geo["stops"] = [];
      legs.forEach((leg, i) => {
        const nx = side(i), top = leg.top + 24, bottom = Math.max(top + 10, leg.bottom - 24);
        const mid = (y + top) / 2;
        d += i === 0 ? `C${w * 0.74} ${y - 110} ${nx} ${y - 60} ${nx} ${top}` : `C${x} ${mid} ${nx} ${mid} ${nx} ${top}`;
        d += `L${nx} ${bottom}`;
        const n = Math.max(1, Math.round((bottom - top) / 520));
        for (let k = 0; k < n; k++) stops.push({ x: nx, y: top + ((k + 0.5) / n) * (bottom - top), slug: "" });
        x = nx; y = bottom;
      });
      // Spread the list over the stops there is room for: first one Istanbul, last one the latest trip
      stops.forEach((s, i) => {
        const span = stops.length > 1 ? (i * (STOPS.length - 1)) / (stops.length - 1) : 0;
        s.slug = STOPS[stops.length > STOPS.length ? i % STOPS.length : Math.round(span)];
      });
      setGeo({ w, h: el.offsetHeight, d, stops });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layoutKey]);

  useEffect(() => {
    const path = route.current, el = wrap.current;
    if (!geo || !path || !el || !flown.current || !plane.current) return;
    const total = path.getTotalLength();
    // Height -> distance along the route. The first metres climb, so heights are kept increasing.
    const table: { y: number; l: number }[] = [];
    let max = -Infinity;
    for (let l = 0; l <= total; l += 8) { max = Math.max(max, path.getPointAtLength(l).y); table.push({ y: max, l }); }
    const lengthAt = (y: number) => {
      let a = 0, b = table.length - 1;
      while (a < b) { const m = (a + b) >> 1; if (table[m].y < y) a = m + 1; else b = m; }
      return table[a].l;
    };
    const draw = (l: number) => {
      const p = path.getPointAtLength(l), q = path.getPointAtLength(Math.min(total, l + 2)), o = path.getPointAtLength(Math.max(0, l - 2));
      const angle = (Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI;
      plane.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
      flown.current!.style.strokeDasharray = `${l} ${total}`;
      geo.stops.forEach((s, i) => stopEls.current[i]?.toggleAttribute("data-passed", l >= lengthAt(s.y) - 4));
    };
    if (reduce) { draw(total); return; }

    const goal = () => {
      const top = -el.getBoundingClientRect().top, vh = window.innerHeight;
      const left = document.documentElement.scrollHeight - vh - window.scrollY;
      const at = 0.5 * clamp(window.scrollY / 500) + 0.45 * clamp(1 - left / 500);
      return window.scrollY < 4 ? 60 : lengthAt(top + vh * at + 60);
    };
    let now = goal(), frame = 0;
    const tick = () => {
      const g = goal();
      now += (g - now) * 0.09;
      if (Math.abs(g - now) < 0.5) now = g;
      draw(now);
      frame = now === g ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { frame ||= requestAnimationFrame(tick); };
    draw(now);
    window.addEventListener("scroll", wake, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", wake); };
  }, [geo, reduce]);

  return (
    <div ref={wrap} className="relative overflow-x-clip">
      {geo && (
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
          <svg width={geo.w} height={geo.h} className="absolute inset-0">
            <path ref={route} d={geo.d} fill="none" stroke="var(--border-strong)" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
            <path ref={flown} d={geo.d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          {geo.stops.map((s, i) => (
            <div
              key={i}
              ref={(n) => { stopEls.current[i] = n; }}
              className="flight-stop absolute w-24 -translate-x-1/2 -translate-y-1/2 bg-[var(--bg)] py-2 text-center"
              style={{ left: s.x, top: s.y }}
            >
              <span className="num block text-xl font-bold leading-none">{PLACES[s.slug].code}</span>
              <span className="mt-1.5 block text-xs">{CITY[s.slug]?.[locale] ?? PLACES[s.slug].city}</span>
            </div>
          ))}
          <svg width={geo.w} height={geo.h} className="absolute inset-0">
            <g ref={plane}>
              <circle r="23" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" />
              {/* top view, nose to the right */}
              <path fill="var(--accent)" d="M15 0c0-1.4-1.6-2.2-3.4-2.2H5.2L-1.6-13h-3.2L-1.4-2.2h-6L-10.2-6h-2.4L-11 0l-1.6 6h2.4l2.8-3.8h6L-4.8 13h3.2L5.2 2.2h6.4C13.4 2.2 15 1.4 15 0Z" />
            </g>
          </svg>
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
