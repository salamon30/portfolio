"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { BOARD, flightNo, localNum } from "./featured";

const COPY: Record<Locale, { title: string; year: string; flight: string; project: string; gate: string; note: string }> = {
  en: { title: "Departures", year: "Year", flight: "Flight", project: "Project", gate: "Gate", note: "Result / tools" },
  tr: { title: "Gidiş", year: "Yıl", flight: "Uçuş", project: "Proje", gate: "Kapı", note: "Sonuç / araçlar" },
  de: { title: "Abflug", year: "Jahr", flight: "Flug", project: "Projekt", gate: "Gate", note: "Ergebnis / Tools" },
};
const LEN = 17;
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Split-flap letters: they flip through random characters and stop from left to right. */
function Flaps({ text, delay }: { text: string; delay: number }) {
  const target = text.toUpperCase().padEnd(LEN).slice(0, LEN);
  const [shown, setShown] = useState(target);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(target);
    let step = -Math.round(delay / 45);
    const id = setInterval(() => {
      step++;
      setShown(Array.from(target, (c, i) => (c === " " || step > i + 7 ? c : CHARS[Math.floor(Math.random() * CHARS.length)])).join(""));
      if (step > LEN + 7) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [target, delay]);

  return (
    <span aria-hidden className="flex gap-px sm:gap-[2px]">
      {Array.from(shown, (c, i) => (
        <span key={i} className="flap">{c}</span>
      ))}
    </span>
  );
}

export function DepartureBoard({ projects, locale, gate }: { projects: Project[]; locale: Locale; gate: (p: Project) => string }) {
  const c = COPY[locale];
  const cols = "grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:px-7 lg:grid-cols-[3.5rem_4rem_25.5rem_1fr_auto] lg:gap-x-7";

  return (
    <div className="board overflow-hidden rounded-2xl">
      <div className="flex items-center gap-4 px-4 pb-4 pt-5 sm:px-7">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="text-[#ffc83d]">
          <path d="M2.5 19h19v2h-19zM22 9.6c-.2-.8-1-1.3-1.8-1.1L14.900 10 8 3.600l-1.900.5 4.100 7.200-5 1.300-2-1.500-1.400.4 2.600 4.500L21 11.500c.7-.3 1.200-1.100 1-1.900z" />
        </svg>
        <p className="text-2xl font-semibold tracking-tight text-white md:text-3xl">{c.title}</p>
      </div>
      <div aria-hidden className={`${cols} border-b border-white/10 pb-2 text-xs text-white/60`}>
        <span className="hidden lg:block">{c.year}</span>
        <span className="hidden lg:block">{c.flight}</span>
        <span>{c.project}</span>
        <span className="hidden lg:block">{c.gate}</span>
        <span className="hidden text-right lg:block">{c.note}</span>
        <span className="text-right lg:hidden">{c.year}</span>
      </div>
      <ul>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              aria-label={`${p.titles[locale]}, ${p.year}`}
              className={`${cols} board-row border-b border-white/5 py-2.5`}
            >
              <span className="num hidden text-sm text-white/80 lg:block">{p.year}</span>
              <span className="num hidden text-sm text-white/60 lg:block">{flightNo(p.slug)}</span>
              <Flaps text={BOARD[p.slug]?.name ?? p.titles.en} delay={i * 110} />
              <span className="hidden text-sm text-white/75 lg:block">{gate(p)}</span>
              <span className="num hidden text-right text-sm text-[#ffc83d] lg:block">{localNum(BOARD[p.slug]?.note ?? "", locale)}</span>
              <span className="num text-right text-xs text-white/70 lg:hidden">{p.year}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
