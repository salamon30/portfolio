"use client";

import { useEffect, useRef, useState } from "react";
import sensors from "./sensors.json";
import { LOOP_MS, SHORT } from "./motion";
import type { Theme } from "./themes";

/** Phone and tablet version of the side scenery: one slim line under the header. */
const PAD = 22;

/** Height of the line: higher when there are names under it. */
const lineY = (theme: Theme) => (theme.left ? 15 : 21);

function line(theme: Theme, w: number): string {
  const Y = lineY(theme);
  const len = w - PAD * 2;
  if (theme.shape === "sensors")
    return sensors.T50.map((v, i) => `${i ? "L" : "M"}${(PAD + (i / (sensors.T50.length - 1)) * len).toFixed(1)} ${(Y + 6 - Math.max(-2, v) * 3.6).toFixed(1)}`).join("");
  if (theme.shape === "wave" || theme.shape === "bounce") {
    const n = Math.max(4, Math.round(len / 46)), s = len / n;
    let d = `M${PAD} ${Y}`;
    for (let i = 0; i < n; i++) {
      const x = PAD + s * (i + 1);
      // the ball hops along the ground; everything else sways gently
      d += theme.shape === "bounce" ? `Q${x - s / 2} ${Y - 18} ${x} ${Y + 5}` : `Q${x - s / 2} ${Y + (i % 2 ? 7 : -7)} ${x} ${Y}`;
    }
    return d;
  }
  return `M${PAD} ${Y}H${w - PAD}`;
}

export function TopStrip({ theme, reduce }: { theme: Theme | null; reduce: boolean }) {
  const [w, setW] = useState(0);
  const path = useRef<SVGPathElement>(null);
  const mover = useRef<SVGGElement>(null);
  const stopEls = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const size = () => setW(document.documentElement.clientWidth);
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    const p = path.current, m = mover.current;
    if (!w || !theme || !p || !m) return;
    const total = p.getTotalLength();
    const draw = (q: number) => {
      const at = p.getPointAtLength(q * total);
      const spin = theme.shape === "bounce" ? q * total : theme.flat ?? 0;
      m.setAttribute("transform", `translate(${at.x} ${at.y}) scale(0.6) rotate(${spin})`);
      p.style.strokeDasharray = `${q * total} 99999`;
      stopEls.current.forEach((el) => el?.toggleAttribute("data-passed", at.x >= el.offsetLeft - 2));
    };
    if (reduce) { draw(1); return; }
    let now = 0, frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room < SHORT) {
        draw(((t - start) / LOOP_MS) % 1);
        frame = requestAnimationFrame(tick);
        return;
      }
      const goal = Math.min(1, Math.max(0, window.scrollY / room));
      now += (goal - now) * 0.12;
      if (Math.abs(goal - now) < 0.0005) now = goal;
      draw(now);
      if (now !== goal) frame = requestAnimationFrame(tick);
    };
    const wake = () => { frame ||= requestAnimationFrame(tick); };
    draw(0);
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    const ro = new ResizeObserver(wake);
    ro.observe(document.body);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); window.removeEventListener("scroll", wake); };
  }, [w, theme, reduce]);

  if (!w || !theme) return null;
  const d = line(theme, w);
  const Y = lineY(theme);
  const stops = [...(theme.left ?? []), ...(theme.right ?? [])];
  const names = stops.length <= 4;

  return (
    <div aria-hidden className={`rail-strip pointer-events-none fixed inset-x-0 top-16 z-20 print:hidden ${stops.length ? "h-11" : "h-9"}`}>
      <svg width={w} height="44" className="absolute inset-0">
        {theme.shape === "track" ? (
          <>
            <path d={`M${PAD} ${Y}H${w - PAD}`} stroke="var(--border-strong)" strokeWidth="12" strokeDasharray="2 8" />
            <path d={`M${PAD} ${Y - 3.5}H${w - PAD}M${PAD} ${Y + 3.5}H${w - PAD}`} stroke="var(--border-strong)" strokeWidth="1.5" />
          </>
        ) : (
          <path d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray={theme.shape === "sensors" ? undefined : "1.5 6"} strokeLinecap="round" />
        )}
        <path ref={path} d={d} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: "0 99999" }} />
        <g ref={mover}>
          {theme.shape === "sensors" ? <circle r="7" fill="var(--accent)" /> : (
            <>
              {!theme.bare && <circle r="20" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2.5" />}
              {theme.icon}
            </>
          )}
        </g>
      </svg>
      {stops.map((s, i) => (
        <span
          key={i}
          ref={(n) => { stopEls.current[i] = n; }}
          className="strip-stop"
          style={{ left: PAD + ((i + 0.5) / stops.length) * (w - PAD * 2) }}
        >
          {s.after ? <><span className="rail-before">{s.code}</span><span className="rail-after">{s.after}</span></> : names && s.label ? s.label : s.code}
        </span>
      ))}
    </div>
  );
}
