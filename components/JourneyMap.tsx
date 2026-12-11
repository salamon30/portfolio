"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";

/**
 * The journey as a metro map: three lines (study, work, court) running through real dates.
 * The civil -> computer engineering switch is a transfer station, the move from Istanbul to
 * Bavaria is the change of zone behind the lines, and the tennis line runs from the 2014 junior
 * title to coaching today. Station positions come from the dates; details come from i18n.
 */

type Span = { lane: 0 | 1 | 2; start: number; end: number | "now" | null; label: "above" | "below"; star?: boolean };

const SPANS: Record<string, Span> = {
  tennis: { lane: 2, start: 2014.45, end: null, label: "above" },
  "khas-civil": { lane: 0, start: 2020.75, end: 2022.6, label: "above" },
  "khas-cs": { lane: 0, start: 2022.6, end: 2025.5, label: "above" },
  "thd-msc": { lane: 0, start: 2025.78, end: "now", label: "above" },
  astay: { lane: 1, start: 2022.5, end: 2022.75, label: "below" },
  mckinsey: { lane: 1, start: 2023.5, end: null, label: "above", star: true },
  kpmg: { lane: 1, start: 2024.67, end: 2025.03, label: "above" },
  vodafone: { lane: 1, start: 2025.05, end: 2025.88, label: "below" },
  "tennis-coach": { lane: 2, start: 2025.78, end: "now", label: "below" },
};

const SHORT: Record<string, Record<Locale, string>> = {
  tennis: { en: "Junior champion", tr: "Gençler şampiyonu", de: "Jugendmeister" },
  "khas-civil": { en: "Civil Eng.", tr: "İnşaat Müh.", de: "Bauingenieurwesen" },
  "khas-cs": { en: "Computer Eng.", tr: "Bilgisayar Müh.", de: "Informatik" },
  "thd-msc": { en: "M.Eng. AI", tr: "Y. Lisans YZ", de: "M.Eng. KI" },
  astay: { en: "Astay", tr: "Astay", de: "Astay" },
  mckinsey: { en: "McKinsey Forward", tr: "McKinsey Forward", de: "McKinsey Forward" },
  kpmg: { en: "KPMG", tr: "KPMG", de: "KPMG" },
  vodafone: { en: "Vodafone", tr: "Vodafone", de: "Vodafone" },
  "tennis-coach": { en: "Tennis coach", tr: "Tenis antrenörü", de: "Tennistrainer" },
};

const COPY: Record<Locale, {
  lanes: [string, string, string]; transfer: string; move: string; now: string; hint: string;
  zones: [string, string, string]; swipe: string; types: Record<string, string>;
}> = {
  en: {
    lanes: ["Study", "Work", "Court"], transfer: "switched to CS", move: "moved to Germany", now: "now",
    hint: "Select a station", zones: ["Türkiye", "Istanbul", "Bavaria"], swipe: "Swipe to see the whole line →",
    types: { education: "Education", work: "Work", achievement: "Recognition" },
  },
  tr: {
    lanes: ["Okul", "İş", "Kort"], transfer: "bilgisayara geçiş", move: "Almanya'ya taşınma", now: "bugün",
    hint: "Bir durak seç", zones: ["Türkiye", "İstanbul", "Bavyera"], swipe: "Tüm hattı görmek için kaydır →",
    types: { education: "Eğitim", work: "İş", achievement: "Başarı" },
  },
  de: {
    lanes: ["Studium", "Arbeit", "Platz"], transfer: "Wechsel zur Informatik", move: "Umzug nach Deutschland", now: "heute",
    hint: "Station auswählen", zones: ["Türkei", "Istanbul", "Bayern"], swipe: "Wischen für die ganze Linie →",
    types: { education: "Ausbildung", work: "Arbeit", achievement: "Auszeichnung" },
  },
};

const LANE_COLOR = ["#8b5cf6", "var(--accent)", "#f59e0b"] as const;
const LANE_Y = [86, 166, 246];
const W = 1000;
const H = 320;
const GUTTER = 92;
const BREAK_X = 196;

function nowYear() {
  const d = new Date();
  return Math.min(2027.2, d.getFullYear() + (d.getMonth() + 0.5) / 12);
}

/** Piecewise time scale: 2014 squeezed into the left, a break, then 2020 -> now. */
function makeX(now: number) {
  return (t: number) => {
    if (t < 2017) return GUTTER + ((t - 2013.9) / 1.3) * (BREAK_X - 22 - GUTTER);
    return BREAK_X + 18 + ((t - 2020.3) / (now + 0.25 - 2020.3)) * (W - 24 - BREAK_X - 18);
  };
}

export default function JourneyMap() {
  const { t, locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [selected, setSelected] = useState("thd-msc");
  const [now, setNow] = useState(2026.95);
  useEffect(() => setNow(nowYear()), []);
  const x = useMemo(() => makeX(now), [now]);

  // On phones, start scrolled to the present
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const items = t.journey.items;
  const sel = items.find((i) => i.id === selected);
  const draw = (delay: number) =>
    reduce ? {} : { initial: { pathLength: 0 }, animate: inView ? { pathLength: 1 } : {}, transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] as const } };
  const end = (s: Span) => (s.end === "now" ? now : s.end ?? s.start);

  const istanbulEnd = x(2025.78);
  const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026].filter((y) => y <= now);

  return (
    <div ref={ref}>
      <div ref={scroller} className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] md:mx-0 md:overflow-visible md:px-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full min-w-[860px]" role="group" aria-label={t.journey.title}>
          {/* zones: where I lived */}
          <rect x={GUTTER - 6} y={30} width={BREAK_X - GUTTER} height={H - 70} rx={14} fill="var(--bg-subtle)" />
          <rect x={BREAK_X + 10} y={30} width={istanbulEnd - BREAK_X - 10} height={H - 70} rx={14} fill="var(--bg-subtle)" />
          <rect x={istanbulEnd + 4} y={30} width={W - istanbulEnd - 8} height={H - 70} rx={14}
            fill="color-mix(in srgb, var(--accent) 7%, var(--bg-subtle))" />
          {[[GUTTER + 6, copy.zones[0]], [BREAK_X + 22, copy.zones[1]], [istanbulEnd + 16, copy.zones[2]]].map(([zx, label]) => (
            <text key={label as string} x={zx as number} y={50} fontSize="10.5" letterSpacing="0.14em" fill="var(--fg-faint)"
              style={{ textTransform: "uppercase" }}>{label}</text>
          ))}

          {/* lane names */}
          {LANE_Y.map((y, i) => (
            <g key={i}>
              <rect x={4} y={y - 11} width={70} height={22} rx={11} fill={LANE_COLOR[i]} />
              <text x={39} y={y + 4} fontSize="11" fontWeight="600" textAnchor="middle" fill="#fff">{copy.lanes[i]}</text>
            </g>
          ))}

          {/* axis break between 2014 and 2020 */}
          <g stroke="var(--fg-faint)" strokeWidth="1.5">
            <path d={`M${BREAK_X - 6} ${H - 28}l8 -12M${BREAK_X + 2} ${H - 28}l8 -12`} />
          </g>
          {/* year ticks */}
          <text x={x(2014.45)} y={H - 16} fontSize="10.5" textAnchor="middle" fill="var(--fg-faint)" className="tabular-nums">2014</text>
          {years.map((yr) => (
            <text key={yr} x={x(yr)} y={H - 16} fontSize="10.5" textAnchor="middle" fill="var(--fg-faint)" className="tabular-nums">{yr}</text>
          ))}

          {/* tennis never stopped: a faint line from the title to coaching */}
          <motion.path d={`M${x(2014.45)} ${LANE_Y[2]}H${x(2025.78)}`} fill="none" stroke={LANE_COLOR[2]} strokeOpacity="0.35"
            strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" {...draw(0.2)} />
          {/* study: dashed connection across the move */}
          <motion.path d={`M${x(2025.5)} ${LANE_Y[0]}H${x(2025.78)}`} fill="none" stroke={LANE_COLOR[0]} strokeOpacity="0.5"
            strokeWidth="2.5" strokeDasharray="2 5" {...draw(0.9)} />

          {/* the lines */}
          {Object.entries(SPANS).filter(([, s]) => s.end !== null).map(([id, s]) => (
            <motion.path key={id} d={`M${x(s.start)} ${LANE_Y[s.lane]}H${x(end(s))}`} fill="none" stroke={LANE_COLOR[s.lane]}
              strokeWidth="8" strokeLinecap="round" {...draw(0.15 + (s.start - 2020) * 0.12)} />
          ))}

          {/* annotations */}
          <g fontSize="10" fill="var(--fg-muted)" fontStyle="italic">
            <text x={x(2022.6)} y={LANE_Y[0] + 30} textAnchor="middle">↳ {copy.transfer}</text>
            <text x={x(2025.64)} y={LANE_Y[1] + 52} textAnchor="middle">✈ {copy.move}</text>
          </g>

          {/* now */}
          <line x1={x(now)} x2={x(now)} y1={34} y2={H - 40} stroke="var(--fg-faint)" strokeDasharray="3 4" />
          <text x={x(now)} y={H - 28} fontSize="10" textAnchor="middle" fill="var(--fg-muted)" fontWeight="600">{copy.now}</text>

          {/* stations */}
          {Object.entries(SPANS).map(([id, s]) => {
            const item = items.find((i) => i.id === id);
            if (!item) return null;
            const cx = x(s.start);
            const cy = LANE_Y[s.lane];
            const on = selected === id;
            const transfer = id === "khas-cs";
            const labelX = s.end !== null ? (x(s.start) + x(end(s))) / 2 : cx;
            const labelY = s.label === "above" ? cy - 20 : cy + 30;
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${SHORT[id]?.[locale] ?? item.org}: ${item.title}, ${item.org}, ${item.period}`}
                onClick={() => setSelected(id)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(id); } }}
                className="cursor-pointer outline-none [&:focus-visible>circle:first-of-type]:stroke-[var(--accent)]"
              >
                {/* larger hit area */}
                <rect x={Math.min(cx, labelX) - 40} y={Math.min(cy, labelY) - 16} width={Math.abs(labelX - cx) + 80} height={Math.abs(labelY - cy) + 30} fill="transparent" />
                {s.star ? (
                  <path d={star(cx, cy, on ? 11 : 9)} fill="var(--bg)" stroke={LANE_COLOR[s.lane]} strokeWidth="3" />
                ) : (
                  <circle cx={cx} cy={cy} r={on ? 10 : transfer ? 9 : 7.5} fill="var(--bg)" stroke={on ? "var(--fg)" : LANE_COLOR[s.lane]} strokeWidth={transfer ? 4 : 3} />
                )}
                {on && !reduce && (
                  <circle cx={cx} cy={cy} r={10} fill="none" stroke={LANE_COLOR[s.lane]} strokeWidth="2">
                    <animate attributeName="r" from="10" to="20" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.8" to="0" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <text x={labelX} y={labelY} fontSize="12" fontWeight={on ? 700 : 500} textAnchor="middle"
                  fill={on ? "var(--fg)" : "var(--fg-muted)"}>{SHORT[id]?.[locale] ?? item.org}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-1 text-xs text-faint md:hidden">{copy.swipe}</p>

      {/* station detail */}
      <div className="mt-6 min-h-[168px]">
        <AnimatePresence mode="wait">
          {sel && (
            <motion.div
              key={sel.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="card relative overflow-hidden p-6"
            >
              <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: LANE_COLOR[SPANS[sel.id]?.lane ?? 1] }} />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
                <span className="num">{sel.period}</span>
                <span>·</span>
                <span>{copy.types[sel.type] ?? sel.type}</span>
              </div>
              <h2 className="mt-1.5 font-sans text-xl font-semibold tracking-tight">{sel.title}</h2>
              <p className="mt-0.5 text-sm text-muted">
                <span className="font-medium text-[var(--fg)]">{sel.org}</span>
                <span className="text-faint"> · {sel.location}</span>
              </p>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{sel.summary}</p>
            </motion.div>
          )}
        </AnimatePresence>
        {!sel && <p className="text-sm text-muted">{copy.hint}</p>}
      </div>
    </div>
  );
}

function star(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}
