"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useT } from "@/lib/i18n";
import sensors from "./sensors.json";
import { TopStrip } from "./TopStrip";
import { LOOP_MS, SHORT } from "./motion";
import { themeFor, type Stop, type Theme } from "./themes";

/**
 * Moving scenery in the empty margins beside the content, one theme per page. The traveller
 * goes down the left margin during the first half of the page and down the right one during
 * the second. On pages too short to scroll it travels by itself. Decoration only: hidden from
 * screen readers, ignores the mouse, and below 1280 px, where there are
 * no margins, TopStrip shows the same journey as a slim line under the header.
 */
const CONTENT = 1088; // inner width of .container-page

type Box = { m: number; h: number };

function linePath(theme: Theme, { m, h }: Box, side: 0 | 1): string {
  const x = m / 2, a = Math.min(16, m * 0.16);
  if (theme.shape === "sensors") {
    const v = side ? sensors.Ps30 : sensors.T50;
    return v.map((d, i) => `${i ? "L" : "M"}${(x - 14 + Math.max(-2, Math.min(5, d)) * Math.min(9, m * 0.08)).toFixed(1)} ${((i / (v.length - 1)) * h).toFixed(1)}`).join("");
  }
  if (theme.shape === "wave") {
    const n = Math.max(2, Math.round(h / 150)), s = h / n;
    let d = `M${x} 0`;
    for (let i = 0; i < n; i++) d += `C${x + (i % 2 ? -a : a) * 1.4} ${s * (i + 0.33)} ${x + (i % 2 ? -a : a) * 1.4} ${s * (i + 0.67)} ${x} ${s * (i + 1)}`;
    return d;
  }
  if (theme.shape === "bounce") {
    const n = Math.max(2, Math.round(h / 130)), s = h / n, r = m / 2 - 22;
    let d = `M${x - r} 0`;
    for (let i = 0; i < n; i++) d += `L${i % 2 ? x - r : x + r} ${s * (i + 1)}`;
    return d;
  }
  return `M${x} 0V${h}`;
}

function Rail({ theme, box, side, stops, refs }: {
  theme: Theme; box: Box; side: 0 | 1; stops: Stop[]; refs: RailRefs;
}) {
  const d = linePath(theme, box, side);
  const x = box.m / 2;
  const sensor = theme.shape === "sensors";
  return (
    <div className="absolute top-0" style={{ width: box.m, height: box.h, [side ? "right" : "left"]: 0 }}>
      <svg width={box.m} height={box.h} className="absolute inset-0 overflow-visible">
        {theme.shape === "track" ? (
          <>
            <path d={`M${x - 7} 0V${box.h}M${x + 7} 0V${box.h}`} stroke="var(--border-strong)" strokeWidth="2" />
            <path d={d} stroke="var(--border-strong)" strokeWidth="24" strokeDasharray="3 13" />
          </>
        ) : (
          <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth={sensor ? 1.5 : 2} strokeDasharray={sensor ? undefined : "2 9"} strokeLinecap="round" />
        )}
        <path ref={(n) => { refs.line[side] = n; }} d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: "0 99999" }} />
      </svg>
      {stops.map((s, i) => (
        <div
          key={i}
          ref={(n) => { refs.stops[side][i] = n; }}
          className="rail-stop"
          style={{ top: ((i + 0.5) / stops.length) * box.h, left: x }}
        >
          <span className="num block text-lg font-bold leading-none">
            {s.after ? <><span className="rail-before">{s.code}</span><span className="rail-after">{s.after}</span></> : s.code}
          </span>
          {s.label && <span className="mt-1 block text-xs">{s.label}</span>}
        </div>
      ))}
      {theme.foot && (
        <p className="absolute w-full text-center text-[var(--accent)]" style={{ top: box.h + 10 }}>
          <span className="num block text-sm font-bold leading-none">{theme.foot[side].code}</span>
          <span className="mt-1 block text-xs text-muted">{theme.foot[side].label}</span>
        </p>
      )}
      <svg width={box.m} height={box.h} className="absolute inset-0 overflow-visible">
        <g ref={(n) => { refs.mover[side] = n; }} style={{ opacity: 0 }}>
          {sensor ? <circle r="5" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2" /> : (
            <>
              {!theme.bare && <circle r="21" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" />}
              {theme.icon}
            </>
          )}
        </g>
      </svg>
    </div>
  );
}

type RailRefs = {
  line: (SVGPathElement | null)[];
  mover: (SVGGElement | null)[];
  stops: (HTMLDivElement | null)[][];
};

export default function SideRails() {
  const path = usePathname();
  const { locale } = useT();
  const reduce = useReducedMotion();
  const theme = useMemo(() => themeFor(path, locale), [path, locale]);
  const [box, setBox] = useState<Box | null>(null);
  const [narrow, setNarrow] = useState(false);
  const refs = useRef<RailRefs>({ line: [], mover: [], stops: [[], []] }).current;

  useEffect(() => {
    const size = () => {
      const w = document.documentElement.clientWidth;
      // 64 px header above, room for the "Ask about Recep" button below
      setNarrow(window.innerWidth < 1280);
      setBox(window.innerWidth < 1280 ? null : { m: (w - CONTENT) / 2, h: window.innerHeight - 64 - 130 });
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    if (!box || !theme) return;
    const lens = refs.line.map((l) => l?.getTotalLength() ?? 0);
    const both = theme.shape === "sensors";

    const draw = (p: number) => {
      for (const s of [0, 1] as const) {
        const line = refs.line[s], mover = refs.mover[s];
        if (!line || !mover) continue;
        const q = both ? p : Math.min(1, Math.max(0, p * 2 - s)); // progress on this side
        const l = q * lens[s];
        const pt = line.getPointAtLength(l);
        let turn = "";
        if (theme.turn) {
          const a = line.getPointAtLength(Math.max(0, l - 3)), b = line.getPointAtLength(Math.min(lens[s], l + 3));
          turn = ` rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`;
        } else if (theme.shape === "bounce") turn = ` rotate(${l * 1.5})`;
        mover.setAttribute("transform", `translate(${pt.x} ${pt.y})${turn}`);
        // it leaves at the bottom left and comes back at the top right
        mover.style.opacity = both || (s === 0 ? p < 0.5 : p >= 0.5) ? "1" : "0";
        line.style.strokeDasharray = `${l} 99999`;
        refs.stops[s].forEach((el) => el?.toggleAttribute("data-passed", q * box.h >= el.offsetTop - 4));
      }
    };
    if (reduce) { draw(1); return; }

    let now = 0, frame = 0;
    const start = performance.now();
    const room = () => document.documentElement.scrollHeight - window.innerHeight;
    const tick = (t: number) => {
      frame = 0;
      const r = room();
      if (r < SHORT) {
        now = ((t - start) / LOOP_MS) % 1;
        draw(now);
        frame = requestAnimationFrame(tick);
        return;
      }
      const goal = 0.03 + 0.97 * Math.min(1, window.scrollY / r);
      now += (goal - now) * 0.08;
      if (Math.abs(goal - now) < 0.0004) now = goal;
      draw(now);
      if (now !== goal) frame = requestAnimationFrame(tick);
    };
    const wake = () => { frame ||= requestAnimationFrame(tick); };
    draw(0);
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    const ro = new ResizeObserver(wake); // content that loads later changes the page height
    ro.observe(document.body);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); window.removeEventListener("scroll", wake); };
  }, [box, theme, reduce, refs]);

  if (narrow) return <TopStrip key={path} theme={themeFor(path, locale, true)} reduce={Boolean(reduce)} />;
  if (!box || !theme) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-20 z-[1] print:hidden" style={{ height: box.h }}>
      {([0, 1] as const).map((s) => (
        <Rail key={`${path}-${s}`} theme={theme} box={box} side={s} stops={(s ? theme.right : theme.left) ?? []} refs={refs} />
      ))}
    </div>
  );
}
