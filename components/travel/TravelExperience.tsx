"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COUNTRIES, type Country } from "@/lib/travel";
import { HOME, PLACES, distanceKm } from "@/lib/travelGeo";
import { useT, type Locale } from "@/lib/i18n";
import Lightbox from "./Lightbox";

const TravelGlobe = dynamic(() => import("./TravelGlobe"), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-square w-full max-w-[620px] animate-pulse rounded-full bg-subtle" />,
});

type Copy = {
  countries: string; cities: string; continents: string; photos: string; farthest: string; fromHome: string;
  boarding: string; passenger: string; home: string; living: string; year: string; dest: string; gate: string;
  stamp: string; hint: string; pick: string; globe: string; gallery: string; noNotes: string;
};

const COPY: Record<Locale, Copy> = {
  en: {
    countries: "countries", cities: "cities", continents: "continents", photos: "photos",
    farthest: "farthest from Istanbul", fromHome: "from Istanbul", boarding: "Boarding pass", passenger: "Passenger",
    home: "Home", living: "Living here", year: "Year", dest: "To", gate: "Gate", stamp: "Photos to come",
    hint: "Drag the globe · click a lit country · zoom with + / −, pinch or double-click", pick: "Pick a boarding pass", globe: "Globe of the countries I have visited",
    gallery: "Photos", noNotes: "",
  },
  tr: {
    countries: "ülke", cities: "şehir", continents: "kıta", photos: "fotoğraf",
    farthest: "İstanbul'a en uzak", fromHome: "İstanbul'dan", boarding: "Biniş kartı", passenger: "Yolcu",
    home: "Yuva", living: "Burada yaşıyorum", year: "Yıl", dest: "Varış", gate: "Kapı", stamp: "Fotoğraflar yakında",
    hint: "Dünyayı sürükle · renkli bir ülkeye tıkla · + / −, iki parmak ya da çift tıkla yakınlaş", pick: "Bir biniş kartı seç", globe: "Gezdiğim ülkelerin küresi",
    gallery: "Fotoğraflar", noNotes: "",
  },
  de: {
    countries: "Länder", cities: "Städte", continents: "Kontinente", photos: "Fotos",
    farthest: "am weitesten von Istanbul", fromHome: "von Istanbul", boarding: "Bordkarte", passenger: "Passagier",
    home: "Heimat", living: "Hier wohne ich", year: "Jahr", dest: "Nach", gate: "Gate", stamp: "Fotos folgen",
    hint: "Globus ziehen · ein leuchtendes Land anklicken · zoomen mit + / −, zwei Fingern oder Doppelklick", pick: "Wähle eine Bordkarte", globe: "Globus der Länder, die ich besucht habe",
    gallery: "Fotos", noNotes: "",
  },
};

const ASIA = new Set(["japan", "south-korea"]);

/** Where a trip started: Istanbul until the move to Bavaria in late 2025, Munich after. */
function originOf(c: Country) {
  if (c.home) return null;
  return Number(c.year) >= 2026 ? PLACES.germany : HOME;
}

export default function TravelExperience() {
  const { t, locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  // open on the country with the most photos
  const [slug, setSlug] = useState(() => [...COUNTRIES].sort((a, b) => b.photos.length - a.photos.length)[0].slug);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const passes = useRef<HTMLDivElement>(null);
  const country = COUNTRIES.find((c) => c.slug === slug) ?? COUNTRIES[0];

  const stats = useMemo(() => {
    const far = COUNTRIES.map((c) => ({ c, km: PLACES[c.slug] ? distanceKm(HOME, PLACES[c.slug]) : 0 }))
      .sort((a, b) => b.km - a.km)[0];
    return {
      countries: COUNTRIES.length,
      cities: COUNTRIES.reduce((n, c) => n + c.cities.length, 0),
      continents: COUNTRIES.some((c) => ASIA.has(c.slug)) ? 2 : 1,
      photos: COUNTRIES.reduce((n, c) => n + c.photos.length, 0),
      far,
    };
  }, []);

  const select = (s: string) => {
    setSlug(s);
    const el = passes.current?.querySelector<HTMLElement>(`[data-pass="${s}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  const place = PLACES[country.slug];
  const origin = originOf(country);
  const km = origin && place ? Math.round(distanceKm(origin, place)) : null;

  return (
    <div>
      {/* ---------- stats ---------- */}
      <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-default bg-[var(--border)] md:grid-cols-5">
        {[
          [stats.countries, copy.countries],
          [stats.cities, copy.cities],
          [stats.continents, copy.continents],
          [stats.photos, copy.photos],
          [`${Math.round(stats.far.km).toLocaleString(locale)} km`, `${copy.farthest}: ${stats.far.c.names[locale]}`],
        ].map(([v, l], i) => (
          <div key={i} className={`bg-[var(--bg)] px-5 py-4 ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}>
            <div className="font-display text-2xl font-bold tracking-tight md:text-3xl">{v}</div>
            <div className="mt-0.5 text-xs text-muted">{l}</div>
          </div>
        ))}
      </div>

      {/* ---------- globe + country ---------- */}
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div className="relative">
          <TravelGlobe selected={slug} onSelect={select} label={copy.globe} />
          <p className="mt-2 text-center text-xs text-faint">{copy.hint}</p>
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={country.slug}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 font-mono text-xs text-muted">
              {origin && place ? (
                <>
                  <span className="font-semibold text-[var(--fg)]">{origin.code}</span>
                  <FlightLine />
                  <span className="font-semibold text-[var(--fg)]">{place.code}</span>
                  {km !== null && <span className="text-faint">· {km.toLocaleString(locale)} km</span>}
                </>
              ) : (
                <span className="rounded-full border border-default px-2 py-0.5">⌂ {copy.home}</span>
              )}
              {country.current && <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-white">{copy.living}</span>}
            </div>
            <h2 className="mt-3 flex items-center gap-3 font-display text-4xl font-bold tracking-tight md:text-5xl">
              <span className="text-4xl md:text-5xl">{country.flag}</span>
              {country.names[locale]}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {country.cities.join(" · ")} <span className="text-faint">· {country.year}</span>
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">{country.notes[locale]}</p>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* ---------- boarding passes ---------- */}
      <p className="mb-3 mt-14 text-xs uppercase tracking-[0.18em] text-[var(--accent)]">{copy.pick}</p>
      <div ref={passes} className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-6 pt-3 [scrollbar-width:thin] md:-mx-0 md:px-0">
        {COUNTRIES.map((c, i) => (
          <BoardingPass key={c.slug} country={c} index={i} active={c.slug === slug} copy={copy} locale={locale} onSelect={select} />
        ))}
      </div>

      {/* ---------- photos ---------- */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div key={country.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {country.photos.length > 0 ? (
              <div className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[210px] md:grid-cols-4">
                {country.photos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setLightbox(i)}
                    className={`group relative overflow-hidden rounded-xl bg-subtle ${
                      i === 0 ? "col-span-2 row-span-2" : i % 5 === 3 ? "col-span-2" : ""
                    }`}
                    aria-label={`${country.names[locale]} ${i + 1}`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            ) : (
              <PassportStamp country={country} copy={copy} locale={locale} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Lightbox photos={country.photos} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
      <span className="sr-only">{t.travel.title}</span>
    </div>
  );
}

function FlightLine() {
  return (
    <span className="relative inline-block h-px w-16 bg-[var(--border-strong)] align-middle">
      <motion.span
        className="absolute -top-[7px] text-[var(--accent)]"
        initial={{ left: "-10%" }}
        animate={{ left: "85%" }}
        transition={{ duration: 1.4, ease: [0.45, 0, 0.2, 1] }}
        aria-hidden
      >
        ✈
      </motion.span>
    </span>
  );
}

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function BoardingPass({ country, index, active, copy, locale, onSelect }: {
  country: Country; index: number; active: boolean; copy: Copy; locale: Locale; onSelect: (s: string) => void;
}) {
  const place = PLACES[country.slug];
  const origin = originOf(country);
  const bars = useMemo(() => {
    let h = hash(country.slug);
    return Array.from({ length: 22 }, () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return 1 + (h % 3); });
  }, [country.slug]);
  const notch = "radial-gradient(circle 10px at 70% 0, transparent 97%, #000 100%) top / 100% 51% no-repeat, radial-gradient(circle 10px at 70% 100%, transparent 97%, #000 100%) bottom / 100% 51% no-repeat";

  return (
    <button
      type="button"
      data-pass={country.slug}
      onClick={() => onSelect(country.slug)}
      aria-pressed={active}
      className="snap-center shrink-0 text-left transition-transform duration-300"
      style={{ transform: active ? "translateY(-8px)" : "none" }}
    >
      <div
        className="relative flex h-[152px] w-[284px] overflow-hidden rounded-2xl border transition-colors"
        style={{
          WebkitMask: notch, mask: notch,
          background: active ? "linear-gradient(135deg, var(--accent), var(--accent-2))" : "var(--bg)",
          borderColor: active ? "transparent" : "var(--border)",
          color: active ? "#fff" : "var(--fg)",
          boxShadow: active ? "0 18px 40px -18px var(--accent)" : undefined,
        }}
      >
        <div className="flex w-[70%] flex-col justify-between p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] opacity-70">
            <span>{copy.boarding}</span>
            <span>{country.flag}</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <span className="text-2xl font-bold">{origin?.code ?? "⌂"}</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" className="opacity-80" aria-hidden>
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)" />
            </svg>
            <span className="text-2xl font-bold">{place?.code ?? "—"}</span>
          </div>
          <div className="flex gap-4 text-[10px] uppercase tracking-[0.12em]">
            <div><div className="opacity-60">{copy.dest}</div><div className="mt-0.5 font-semibold normal-case tracking-normal">{country.names[locale]}</div></div>
            <div><div className="opacity-60">{copy.year}</div><div className="mt-0.5 font-semibold tracking-normal">{country.year}</div></div>
            <div><div className="opacity-60">{copy.gate}</div><div className="mt-0.5 font-semibold tracking-normal">{String(index + 1).padStart(2, "0")}</div></div>
          </div>
        </div>
        <div className="absolute bottom-3 left-[70%] top-3 border-l border-dashed" style={{ borderColor: active ? "rgba(255,255,255,.5)" : "var(--border-strong)" }} />
        <div className="flex w-[30%] flex-col items-center justify-between py-4 pl-2 pr-3">
          <span className="text-[10px] uppercase tracking-[0.14em] opacity-70">
            {country.home ? copy.home : country.current ? copy.living : `${country.photos.length} ${copy.photos}`}
          </span>
          <div className="flex h-14 items-stretch gap-[2px]" aria-hidden>
            {bars.map((w, i) => (
              <span key={i} style={{ width: w, background: "currentColor", opacity: 0.85 }} />
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

function PassportStamp({ country, copy, locale }: { country: Country; copy: Copy; locale: Locale }) {
  const place = PLACES[country.slug];
  const ring = `${copy.stamp} · ${country.names[locale]} · ${copy.stamp} · ${country.names[locale]} · `.toUpperCase();
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-default bg-subtle py-12">
      <motion.svg
        viewBox="0 0 200 200"
        className="h-44 w-44"
        initial={{ scale: 1.6, opacity: 0, rotate: -24 }}
        animate={{ scale: 1, opacity: 1, rotate: -9 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        style={{ color: "var(--accent)" }}
        aria-label={`${copy.stamp}: ${country.names[locale]}`}
      >
        <defs>
          <path id={`ring-${country.slug}`} d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="4" opacity="0.85" />
        <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <text fontSize="11.5" fontWeight="700" letterSpacing="2" fill="currentColor" opacity="0.85">
          <textPath href={`#ring-${country.slug}`}>{ring}</textPath>
        </text>
        <text x="100" y="98" textAnchor="middle" fontSize="30" fontWeight="800" fill="currentColor" fontFamily="ui-monospace, monospace">{place?.code ?? "—"}</text>
        <text x="100" y="122" textAnchor="middle" fontSize="13" fontWeight="600" fill="currentColor" letterSpacing="3">{country.year}</text>
      </motion.svg>
      <p className="text-sm text-muted">{country.flag} {copy.stamp}</p>
    </div>
  );
}
