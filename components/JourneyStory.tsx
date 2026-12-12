"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";

/**
 * The journey told as two chapters (Bavaria now, Istanbul before) plus the tennis prologue,
 * with each school and employer shown by its real logo. Text comes from i18n (t.journey.items);
 * this file only adds the grouping, the logos and the short labels.
 */

type Item = ReturnType<typeof useT>["t"]["journey"]["items"][number];
type Logo = { src: string; alt: string; h?: number };

// Real logo files live in /public/logos (Wikimedia Commons / the university's own site).
// Astay and the tennis federation have no freely usable logo file, so they get a neutral badge.
function logosFor(id: string, locale: Locale): Logo[] {
  const khas = { src: locale === "tr" ? "/logos/khas-tr.svg" : "/logos/khas-en.svg", alt: "Kadir Has University", h: 34 };
  switch (id) {
    case "thd-msc": return [{ src: "/logos/thd.png", alt: "Technische Hochschule Deggendorf", h: 26 }];
    case "tennis-coach": return [
      { src: "/logos/ur.svg", alt: "Universität Regensburg", h: 34 },
      { src: "/logos/fau.svg", alt: "FAU Erlangen-Nürnberg", h: 22 },
    ];
    case "vodafone": return [{ src: "/logos/vodafone.svg", alt: "Vodafone", h: 26 }];
    case "kpmg": return [{ src: "/logos/kpmg.svg", alt: "KPMG", h: 26 }];
    case "mckinsey": return [{ src: "/logos/mckinsey.svg", alt: "McKinsey & Company", h: 30 }];
    case "khas-cs":
    case "khas-civil": return [khas];
    default: return [];
  }
}

const TYPE_COLOR = { work: "var(--accent)", education: "#8b5cf6", achievement: "#f59e0b" } as const;

const COPY: Record<Locale, {
  schools: string; companies: string; stats: [string, string][];
  chapters: { now: [string, string]; ist: [string, string]; start: [string, string] };
  move: string; types: Record<string, string>; jump: string;
}> = {
  en: {
    schools: "Education & programmes", companies: "Where I worked",
    stats: [["2", "countries"], ["2", "universities"], ["3", "companies"], ["1", "national title"]],
    chapters: { now: ["Bavaria", "2025 — today"], ist: ["Istanbul", "2020 — 2025"], start: ["Where it started", "2014"] },
    move: "Moved to Germany for the master's", types: { education: "Education", work: "Work", achievement: "Recognition" },
    jump: "Show in the timeline",
  },
  tr: {
    schools: "Eğitim & programlar", companies: "Çalıştığım yerler",
    stats: [["2", "ülke"], ["2", "üniversite"], ["3", "şirket"], ["1", "ulusal şampiyonluk"]],
    chapters: { now: ["Bavyera", "2025 — bugün"], ist: ["İstanbul", "2020 — 2025"], start: ["Her şeyin başladığı yer", "2014"] },
    move: "Yüksek lisans için Almanya'ya taşındım", types: { education: "Eğitim", work: "İş", achievement: "Başarı" },
    jump: "Zaman çizelgesinde göster",
  },
  de: {
    schools: "Studium & Programme", companies: "Wo ich gearbeitet habe",
    stats: [["2", "Länder"], ["2", "Hochschulen"], ["3", "Unternehmen"], ["1", "nationaler Titel"]],
    chapters: { now: ["Bayern", "2025 — heute"], ist: ["Istanbul", "2020 — 2025"], start: ["Wo alles begann", "2014"] },
    move: "Für den Master nach Deutschland gezogen", types: { education: "Ausbildung", work: "Arbeit", achievement: "Auszeichnung" },
    jump: "In der Zeitleiste zeigen",
  },
};

const CHAPTERS: { key: "now" | "ist" | "start"; ids: string[] }[] = [
  { key: "now", ids: ["thd-msc", "tennis-coach"] },
  { key: "ist", ids: ["vodafone", "kpmg", "mckinsey", "khas-cs", "astay", "khas-civil"] },
  { key: "start", ids: ["tennis"] },
];

// logo wall: one tile per institution, pointing at the entry it belongs to
const WALL: { group: "schools" | "companies"; id: string; logo: Logo | "astay" }[] = [
  { group: "schools", id: "thd-msc", logo: { src: "/logos/thd.png", alt: "Technische Hochschule Deggendorf", h: 24 } },
  { group: "schools", id: "khas-cs", logo: { src: "", alt: "Kadir Has University", h: 34 } },
  { group: "companies", id: "vodafone", logo: { src: "/logos/vodafone.svg", alt: "Vodafone", h: 26 } },
  { group: "companies", id: "kpmg", logo: { src: "/logos/kpmg.svg", alt: "KPMG", h: 26 } },
  { group: "schools", id: "mckinsey", logo: { src: "/logos/mckinsey.svg", alt: "McKinsey & Company", h: 30 } },
  { group: "companies", id: "astay", logo: "astay" },
  { group: "companies", id: "tennis-coach", logo: { src: "/logos/ur.svg", alt: "Universität Regensburg", h: 40 } },
  { group: "companies", id: "tennis-coach", logo: { src: "/logos/fau.svg", alt: "FAU Erlangen-Nürnberg", h: 26 } },
];

export function JourneyBackground() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
      <div className="absolute -top-40 left-[12%] h-[460px] w-[460px] rounded-full opacity-40 blur-[110px]"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--accent) 60%, transparent), transparent 70%)" }} />
      <div className="absolute -right-24 top-24 h-[420px] w-[420px] rounded-full opacity-30 blur-[120px]"
        style={{ background: "radial-gradient(closest-side, rgba(139,92,246,.55), transparent 70%)" }} />
      <div className="absolute left-[40%] top-[420px] h-[360px] w-[360px] rounded-full opacity-20 blur-[120px]"
        style={{ background: "radial-gradient(closest-side, rgba(245,158,11,.5), transparent 70%)" }} />
      {/* dot grid */}
      <div className="absolute inset-0 opacity-[0.5] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]"
        style={{ backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
      {/* Istanbul -> Bavaria: a flight arc across the top of the page */}
      <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 top-0 h-[420px] w-full opacity-70">
        <defs>
          <linearGradient id="jr-arc" x1="0" x2="1">
            <stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
            <stop offset=".25" stopColor="#8b5cf6" stopOpacity=".55" />
            <stop offset=".8" stopColor="var(--accent)" stopOpacity=".6" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path id="jr-route" d="M1180 360 C 980 120, 640 40, 300 170" fill="none" stroke="url(#jr-arc)" strokeWidth="1.6" strokeDasharray="3 7" />
        <circle cx="1130" cy="300" r="4" fill="#8b5cf6" opacity=".7" />
        <circle cx="330" cy="158" r="4" fill="var(--accent)" opacity=".8" />
        {!reduce && (
          <g opacity=".75">
            <path d="M-7 0 L7 0 M0 -5 L3 0 L0 5 M-6 -2.5 L-4 0 L-6 2.5" stroke="var(--accent)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
              <mpath href="#jr-route" />
            </animateMotion>
          </g>
        )}
      </svg>
    </div>
  );
}

function LogoImg({ logo }: { logo: Logo }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logo.src} alt={logo.alt} style={{ height: logo.h ?? 26 }} className="w-auto max-w-full object-contain" loading="lazy" />;
}

function Badge({ kind }: { kind: "astay" | "tennis" }) {
  return (
    <span className="flex items-center gap-2 text-slate-700">
      <span className="flex h-8 w-8 items-center justify-center rounded-full"
        style={{ background: kind === "tennis" ? "#fef3c7" : "#e2e8f0", color: kind === "tennis" ? "#b45309" : "#334155" }}>
        {kind === "tennis" ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
            <circle cx="12" cy="12" r="9" /><path d="M5.6 5.6c3.4 3.4 3.4 9.4 0 12.8M18.4 5.6c-3.4 3.4-3.4 9.4 0 12.8" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
            <path d="M4 21V8l6-4v17M10 21V10l10 3v8M3 21h18M7 10v.01M7 14v.01M14 15v.01M17 16v.01" />
          </svg>
        )}
      </span>
      <span className="text-left text-[12px] font-semibold leading-tight">
        {kind === "tennis" ? <>Türkiye<br />Tenis Fed.</> : <>Astay Holding<br /><span className="font-normal text-slate-500">Four Seasons</span></>}
      </span>
    </span>
  );
}

function jumpTo(id: string, reduce: boolean | null) {
  const el = document.getElementById(`j-${id}`);
  if (!el) return;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  el.classList.remove("j-flash");
  void el.offsetWidth;
  el.classList.add("j-flash");
}

export default function JourneyStory() {
  const { t, locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  const reduce = useReducedMotion();
  const items = t.journey.items;
  const byId = (id: string) => items.find((i) => i.id === id);
  const khasSrc = locale === "tr" ? "/logos/khas-tr.svg" : "/logos/khas-en.svg";

  return (
    <div>
      {/* at a glance */}
      <div className="rise mb-10 flex flex-wrap gap-x-8 gap-y-3" style={{ animationDelay: "150ms" }}>
        {copy.stats.map(([n, label]) => (
          <div key={label} className="flex items-baseline gap-2">
            <span className="num text-3xl font-semibold tracking-tight">{n}</span>
            <span className="text-sm text-muted">{label}</span>
          </div>
        ))}
      </div>

      {/* logo wall */}
      <div className="grid gap-8 md:grid-cols-[2fr_5fr]">
        {(["schools", "companies"] as const).map((g) => (
          <div key={g}>
            <p className="mb-3 text-xs uppercase tracking-[0.16em] text-faint">{copy[g]}</p>
            <div className={`grid gap-3 ${g === "schools" ? "grid-cols-2 md:grid-cols-1 [&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-span-1" : "grid-cols-2 sm:grid-cols-3"}`}>
              {WALL.filter((w) => w.group === g).map((w, i) => {
                const item = byId(w.id);
                const alt = w.logo === "astay" ? "Astay Holding" : w.logo.alt;
                return (
                  <button
                    key={`${w.id}-${i}`}
                    type="button"
                    onClick={() => jumpTo(w.id, reduce)}
                    title={`${alt} · ${copy.jump}`}
                    aria-label={`${alt}${item ? `, ${item.period}` : ""}. ${copy.jump}`}
                    className="group flex h-[84px] items-center justify-center rounded-xl border border-black/5 bg-white px-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] dark:border-white/10"
                  >
                    {w.logo === "astay" ? <Badge kind="astay" /> : <LogoImg logo={w.id.startsWith("khas") ? { ...w.logo, src: khasSrc } : w.logo} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* chapters */}
      <div className="mt-20 space-y-4">
        {CHAPTERS.map((ch, ci) => (
          <div key={ch.key}>
            {ch.key === "ist" && <MoveDivider text={copy.move} />}
            {ch.key === "start" && <div className="h-10" />}
            <section className="grid gap-6 md:grid-cols-[220px_1fr] md:gap-10">
              <header className="md:sticky md:top-24 md:self-start">
                <p className="num text-xs text-faint">{copy.chapters[ch.key][1]}</p>
                <h2 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{copy.chapters[ch.key][0]}</h2>
                <span aria-hidden className="mt-3 block h-1 w-12 rounded-full"
                  style={{ background: ci === 0 ? "var(--accent)" : ci === 1 ? "#8b5cf6" : "#f59e0b" }} />
              </header>
              <ol className="relative space-y-4 border-l border-[var(--border)] pl-6 md:pl-8">
                {ch.ids.map((id, i) => {
                  const it = byId(id);
                  return it ? <Entry key={id} it={it} index={i} typeLabel={copy.types[it.type] ?? it.type} locale={locale} /> : null;
                })}
              </ol>
            </section>
          </div>
        ))}
      </div>
    </div>
  );
}

function MoveDivider({ text }: { text: string }) {
  return (
    <div className="my-12 flex items-center gap-4 text-sm text-muted">
      <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,var(--border))]" />
      <span className="flex items-center gap-2 rounded-full border border-default bg-[var(--bg)] px-4 py-1.5">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden className="text-[var(--accent)]">
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
        </svg>
        {text}
      </span>
      <span className="h-px flex-1 bg-[linear-gradient(90deg,var(--border),transparent)]" />
    </div>
  );
}

function Entry({ it, index, typeLabel, locale }: { it: Item; index: number; typeLabel: string; locale: Locale }) {
  const logos = logosFor(it.id, locale);
  const color = TYPE_COLOR[it.type];
  return (
    <motion.li
      id={`j-${it.id}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="card relative scroll-mt-28 p-5 md:p-6"
    >
      <span aria-hidden className="absolute -left-[31px] top-7 h-3 w-3 rounded-full ring-4 ring-[var(--bg)] md:-left-[39px]" style={{ background: color }} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <div className={`flex min-h-16 w-full shrink-0 items-center justify-center rounded-lg border border-black/5 bg-white px-3 py-2 sm:w-36 dark:border-white/10 ${
          logos.length > 1 ? "flex-row gap-4 sm:flex-col sm:gap-1.5" : "gap-3"}`}>
          {logos.length
            ? logos.map((l) => <LogoImg key={l.src} logo={{ ...l, h: logos.length > 1 ? (l.src.includes("ur.svg") ? 32 : 18) : Math.min(l.h ?? 26, 30) }} />)
            : <Badge kind={it.id === "tennis" ? "tennis" : "astay"} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full px-2 py-0.5 font-medium" style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}>{typeLabel}</span>
            <span className="num text-faint">{it.period}</span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{it.title}</h3>
          <p className="mt-0.5 text-sm text-muted">
            <span className="font-medium text-[var(--fg)]">{it.org}</span>
            <span className="text-faint"> · {it.location}</span>
          </p>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">{it.summary}</p>
        </div>
      </div>
    </motion.li>
  );
}
